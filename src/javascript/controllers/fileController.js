// controllers/fileController.js
const fileServices = require('../services/fileServices');
const userServices = require('../services/userServices');
const { validateAndParseImageDataUrl } = require('../services/validationService');
const { checkPermissions, deletePermissions } = require('../services/permissionsServices');


/**
 * Retrieves a list of files based on a view type ('default', 'favorite', 'recent').
 */
async function getFiles(req, res) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { view } = req.query;
  let files;
  try {
    const validViews = ['favorite', 'recent', 'home', 'shared', 'trash', undefined];
    if (view && !validViews.includes(view)) {
      return res.status(400).json({ error: 'Invalid view parameter.' });
    }
    switch (view) {
      case 'favorite':
        files = fileServices.getFavoriteFiles(userId);
        break;
      case 'recent':
        files = fileServices.getRecentFiles(userId);
        break;
      case 'shared':
        files = fileServices.getSharedFiles(userId);
        break;
      case 'trash':
        files = fileServices.getTrashedFiles(userId);
        break;
      default:
        files = fileServices.getTopLevelFiles(userId);
        break;
    }
    res.status(200).json(files.map(f => {
      const json = fileServices.parseFileToJson(f);
      json.canWrite = checkPermissions(f.id, userId, 'write');
      if (view === 'trash') json.trashed = true;
      json.isExplicitlyShared = userServices.getShared(userId).has(f.id);
      return json;
    }));
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve files', message: error.message });
  }
}

/**
 * Retrieves a single node (file or directory) by its ID.
 */
async function getNode(req, res) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    const node = fileServices.getNodeById(nodeId);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    if (!checkPermissions(nodeId, userId, 'read')) {
      return res.status(403).json({ error: 'Forbidden: You do not have access to this node.' });
    }
    userServices.recordRecent(userId, nodeId);
    const nodeJson = fileServices.parseFileToJson(node);
    nodeJson.isExplicitlyShared = userServices.getShared(userId).has(node.id);
    if (node.type === 'dir') {
      // Parse the files to json objects
      const children = fileServices.getChildren(nodeId).map(child => {
        const json = fileServices.parseFileToJson(child);
        json.isExplicitlyShared = userServices.getShared(userId).has(child.id);
        json.canWrite = checkPermissions(child.id, userId, 'write');
        return json;
      });
      return res.status(200).json({ ...node, children });
    }
    if (node.type === 'file' || node.type === 'image') {
        const content = await fileServices.getFileContent(nodeId);
        const meta = fileServices.parseFileToJson(node);
        meta.canWrite = checkPermissions(nodeId, userId, 'write');
        return res.status(200).json({ metadata: meta, content });
    }
    const json = fileServices.parseFileToJson(node);
    json.canWrite = checkPermissions(nodeId, userId, 'write');
    res.status(200).json(json);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve node', message: error.message });
  }
}

/**
 * Creates a new node (file, directory, or image).
 */
async function createNode(req, res) {
  const ownerId = req.user.userId;
  if (!ownerId) return res.status(401).json({ error: "Unauthorized" });


  let { name, parentId, type, content } = req.body;
  let mimeType = undefined; // Will be set for images

  if (!name || !type) {
    return res.status(400).json({ error: 'name and type are required' });
  }

  if (parentId && fileServices.nodeExists(parentId) && fileServices.getNodeById(parentId).ownerId !== ownerId) {
    return res.status(403).json({ error: 'Forbidden: Cannot create node in a folder you do not own.' });
  }
  try {
    // If the type is 'image', validate and parse the content as a data URL
    if (type === 'image') {
      const imageDetails = validateAndParseImageDataUrl(content); // Throws on error
      content = imageDetails.content; // Use the parsed base64 content
      mimeType = imageDetails.mimeType; // Use the parsed mimeType
    }

    const newNode = await fileServices.createNode({
      name,
      parentId: parentId || null,
      ownerId,
      type,
      content,
      mimeType,
    });
    res.status(201).json(fileServices.parseFileToJson(newNode));
  } catch (error) {
    // Catches errors from both validation and service layers
    res.status(400).json({ error: 'Failed to create node', message: error.message });
  }
}


/**
 * Updates a node (name, parent, content, favorite status or trash).
 */
async function updateNode(req, res) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    const { name, parentId, content, favorited, trashed } = req.body;

    if (!fileServices.nodeExists(nodeId)) {
      return res.status(404).json({ error: 'Node not found' });
    }
    if (!checkPermissions(nodeId, userId, 'read') && !checkPermissions(nodeId, userId, 'write')) {
      return res.status(403).json({ error: 'Forbidden: You do not have permission to modify this node.' });
    }
    if (favorited !== undefined) {
      fileServices.toggleFavorite(nodeId, userId);
    }
    if (trashed !== undefined) {
      fileServices.setTrashed(nodeId, userId, trashed);
    }
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (parentId !== undefined) updates.parentId = parentId;
    if (content !== undefined) updates.content = content;
    if (Object.keys(updates).length > 0) {
      if (!checkPermissions(nodeId, userId, 'write')) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to write to that file' });
      }
      if (parentId && fileServices.nodeExists(parentId) && fileServices.getNodeById(parentId).ownerId !== userId) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to move to the specified parent.' });
      }
      await fileServices.patchNode(nodeId, updates);
    }
    const updatedNode = fileServices.getNodeById(nodeId);
    userServices.recordRecent(userId, nodeId);
    res.status(200).json(fileServices.parseFileToJson(updatedNode));
  } catch (error) {
    if (error.message.includes('File content cannot be empty') || error.message.includes('New parent is not a directory')) {
        return res.status(400).json({ error: 'Bad Request', message: error.message });
    }
    res.status(500).json({ error: 'Failed to update node', message: error.message });
  }
}

/**
 * Deletes a node.
 */
async function deleteNode(req, res) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    if (!fileServices.nodeExists(nodeId)) {
      return res.status(404).json({ error: 'Node not found' });
    }
    const node = fileServices.getNodeById(nodeId);
    if (node.ownerId === userId) {
      await fileServices.deleteNode(nodeId);
    } else {
      deletePermissions(nodeId, userId);
      userServices.removeFromTrash(userId, nodeId);
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete node', message: error.message });
  }
}

module.exports = {
  getFiles,
  getNode,
  createNode,
  updateNode,
  deleteNode,
};