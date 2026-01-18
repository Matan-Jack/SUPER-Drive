// controllers/fileController.js
const fileServices = require('../services/fileServices');
const userServices = require('../services/userServices');
const { validateAndParseImageDataUrl } = require('../services/validationService');
const permissionsServices = require('../services/permissionsServices');

/**
 * Helper function to enrich a file document with additional properties
 * needed by the UI, such as `canWrite` and `isExplicitlyShared`.
 * @param {object} file The raw file document from the service.
 * @param {string} userId The ID of the user making the request.
 * @param {string|undefined} view The view context (e.g., 'trash').
 * @returns {Promise<object>} The enriched file object (DTO).
 */
async function _enrichFileDTO(file, userId, view) {
    // Start with the base JSON representation of the file.
    const dto = fileServices.parseFileToJson(file);

    // Asynchronously fetch supplementary data.
    const [canWrite, sharedList] = await Promise.all([
        permissionsServices.checkPermissions(file.id, userId, 'write'),
        userServices.getShared(userId) // Now returns an array
    ]);

    dto.canWrite = canWrite;
    dto.isExplicitlyShared = sharedList.some(sharedId => sharedId.equals(file._id));

    // The 'trashed' status in the UI depends on the view context.
    if (view === 'trash') {
        dto.trashed = true;
    }

    return dto;
}


/**
 * Retrieves a list of files based on a view type ('default', 'favorite', 'recent').
 */
async function getFiles(req, res) {
  // Ensure the user is authenticated
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { view } = req.query;
  try {
    const validViews = ['favorite', 'recent', 'home', 'shared', 'trash', undefined];
    if (view && !validViews.includes(view)) {
      return res.status(400).json({ error: 'Invalid view parameter.' });
    }

    let files;
    switch (view) {
      case 'favorite':
        files = await fileServices.getFavoriteFiles(userId);
        break;
      case 'recent':
        files = await fileServices.getRecentFiles(userId);
        break;
      case 'shared':
        files = await fileServices.getSharedFiles(userId);
        break;
      case 'trash':
        files = await fileServices.getTrashedFiles(userId);
        break;
      default:
        files = await fileServices.getTopLevelFiles(userId);
        break;
    }
    
    // Concurrently enrich all files with the necessary UI properties.
    const enrichedFiles = await Promise.all(
        files.map(f => _enrichFileDTO(f, userId, view))
    );

    res.status(200).json(enrichedFiles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve files', message: error.message });
  }
}

/**
 * Retrieves a single node (file or directory) by its ID.
 */
async function getNode(req, res) {
  // Ensure the user is authenticated
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    const node = await fileServices.getNodeById(nodeId);

    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }
    if (!await permissionsServices.checkPermissions(nodeId, userId, 'read')) {
      return res.status(403).json({ error: 'Forbidden: You do not have access to this node.' });
    }

    await userServices.recordRecent(userId, nodeId);
    
    const enrichedNode = await _enrichFileDTO(node, userId);

    if (node.type === 'dir') {
      const children = await fileServices.getChildren(nodeId);
      // Concurrently enrich all children.
      enrichedNode.children = await Promise.all(
          children.map(child => _enrichFileDTO(child, userId))
      );
      return res.status(200).json(enrichedNode);
    }

    if (node.type === 'file' || node.type === 'image') {
        const content = await fileServices.getFileContent(nodeId);
        return res.status(200).json({ metadata: enrichedNode, content });
    }
    
    res.status(200).json(enrichedNode);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve node', message: error.message });
  }
}

/**
 * Creates a new node (file, directory, or image).
 */
async function createNode(req, res) {
  // Ensure the user is authenticated
  const ownerId = req.user.userId;
  if (!ownerId) return res.status(401).json({ error: "Unauthorized" });

  let { name, parentId, type, content } = req.body;
  let mimeType = undefined;

  if (!name || !type) {
    return res.status(400).json({ error: 'name and type are required' });
  }

  try {
    if (parentId) {
        const parentNode = await fileServices.getNodeById(parentId);
        if (parentNode && String(parentNode.ownerId) !== String(ownerId)) {
            return res.status(403).json({ error: 'Forbidden: Cannot create node in a folder you do not own.' });
        }
    }
    
    if (type === 'image') {
      const imageDetails = validateAndParseImageDataUrl(content);
      content = imageDetails.content;
      mimeType = imageDetails.mimeType;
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
    res.status(400).json({ error: 'Failed to create node', message: error.message });
  }
}


/**
 * Updates a node (name, parent, content, favorite status or trash).
 */
async function updateNode(req, res) {
  // Ensure the user is authenticated
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    const { name, parentId, content, favorited, trashed } = req.body;

    if (!await fileServices.nodeExists(nodeId)) {
      return res.status(404).json({ error: 'Node not found' });
    }
    
    // A user must have at least read permission to interact with a node
    if (!await permissionsServices.checkPermissions(nodeId, userId, 'read')) {
      return res.status(403).json({ error: 'Forbidden: You do not have permission to modify this node.' });
    }

    if (favorited !== undefined) {
      await fileServices.toggleFavorite(nodeId, userId);
    }
    if (trashed !== undefined) {
      await fileServices.setTrashed(nodeId, userId, trashed);
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (parentId !== undefined) updates.parentId = parentId;
    if (content !== undefined) updates.content = content;

    if (Object.keys(updates).length > 0) {
      if (!await permissionsServices.checkPermissions(nodeId, userId, 'write')) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to write to this file' });
      }
      if (parentId) {
          const parentNode = await fileServices.getNodeById(parentId);
          if (parentNode && String(parentNode.ownerId) !== String(userId)) {
            return res.status(403).json({ error: 'Forbidden: You do not have permission to move to the specified parent.' });
          }
      }
      await fileServices.patchNode(nodeId, updates);
    }

    const updatedNode = await fileServices.getNodeById(nodeId);
    await userServices.recordRecent(userId, nodeId);
    const enrichedNode = await _enrichFileDTO(updatedNode, userId);
    res.status(200).json(enrichedNode);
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
  // Ensure the user is authenticated
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { id: nodeId } = req.params;
    const node = await fileServices.getNodeById(nodeId);

    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }

    // Owner performs a hard delete, non-owner just un-shares.
    if (String(node.ownerId) === String(userId)) {
      await fileServices.deleteNode(nodeId);
    } else {
      await permissionsServices.deletePermissions(nodeId, userId);
      await userServices.removeFromTrash(userId, nodeId);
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