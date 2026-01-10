// services/fileServices.js
const { randomUUID } = require('crypto');
const { FileNode, DirectoryNode, ImageNode } = require('../models/File');
const { FileSystem } = require('../models/FileSystem');
const { sendCommandAndReceiveRaw } = require('./communicationModule');
const userServices = require('./userServices'); // Import user services

// --- In-Memory Data Store ---
const fs = new FileSystem();

// --- Private Helpers ---

function _save() {
  // Placeholder for future persistence logic
}

async function _deleteFromFSServerRec(nodeId) {
  const node = fs.nodes.get(nodeId);
  if (!node) return;

  if (node instanceof FileNode) {
    const raw = await sendCommandAndReceiveRaw(`DELETE ${node.fileServerId}`);
    if (!raw.startsWith("204")) {
      console.error(`[LOG] Failed deletion of file ${node.id} from C++ server: ${raw}`);
    }
  } else if (node instanceof DirectoryNode) {
    for (const childId of [...node.children]) {
      await _deleteFromFSServerRec(childId);
    }
  }
}

function _removeNodeFromFSRec(nodeId) {
  const node = fs.nodes.get(nodeId);
  if (!node) return;

  if (node instanceof FileNode) {
    fs.fileServerIdToNodeId.delete(node.fileServerId);
  } else if (node instanceof DirectoryNode) {
    for (const childId of [...node.children]) {
      _removeNodeFromFSRec(childId);
    }
  }

  if (node.parentId === null) {
    fs.topLevelNodes.delete(nodeId);
  }

  fs.nodes.delete(nodeId);

  if (node.parentId) {
    const parent = fs.nodes.get(node.parentId);
    if (parent instanceof DirectoryNode) {
      parent.children.delete(nodeId);
    }
  }
}

function _verifyTopLevelNodes() {
  for (const nodeId of fs.topLevelNodes) {
    const node = fs.nodes.get(nodeId);
    if (!node || node.parentId !== null) {
      console.log(`[LOG] _verifyTopLevelNodes: Removing orphaned node ${nodeId} from topLevelNodes.`);
      fs.topLevelNodes.delete(nodeId);
    }
  }
}

// --- Public Service Functions ---

async function createNode({ name, parentId, ownerId, type, content, mimeType }) {
  const id = randomUUID();
  let node;

  const validTypes = ['dir', 'file', 'image'];
  if (!validTypes.includes(type)) {
    throw new Error(`Invalid node type: ${type}. Must be one of ${validTypes.join(', ')}`);
  }

  if (type === 'dir') {
    node = new DirectoryNode(id, name, parentId, ownerId);
  } else {
    if (!content || content.trim() === '') throw new Error("File content cannot be empty.");
    const fileServerId = randomUUID();
    const raw = await sendCommandAndReceiveRaw(`POST ${fileServerId} ${content}`);
    if (!raw.startsWith("201")) throw new Error(`File Server Error creating file content: ${raw}`);

    node = (type === 'image')
      ? new ImageNode(id, name, parentId, ownerId, fileServerId, mimeType)
      : new FileNode(id, name, parentId, ownerId, fileServerId);
    fs.fileServerIdToNodeId.set(fileServerId, id);
  }

  fs.nodes.set(id, node);
  if (parentId === null) fs.topLevelNodes.add(id);

  if (parentId) {
    const parent = fs.nodes.get(parentId);
    if (parent instanceof DirectoryNode) parent.children.add(id);
  }
  console.log(`[LOG] Node created: Type=${type}, Name=${name}, ID=${id}, ParentID=${parentId}`);
  _save();
  return node;
}

function getNodeById(id) {
  return fs.nodes.get(id);
}

async function getFileContent(fileId) {
  const file = fs.nodes.get(fileId);
  if (!file) throw new Error("File node not found");
  if (!(file instanceof FileNode)) throw new Error("Node is not a file and has no content");

  const raw = await sendCommandAndReceiveRaw(`GET ${file.fileServerId}`);
  if (raw.startsWith("404")) throw new Error("File content not found on server");
  if (!raw.startsWith("200")) throw new Error("Internal File Server Error");

  const boundaryIndex = raw.indexOf("\n\n");
  if (boundaryIndex === -1) throw new Error("File Server Response Format Error");
  return raw.slice(boundaryIndex + 2);
}

async function deleteNode(nodeId) {
  if (!fs.nodes.has(nodeId)) return;
  console.log(`[LOG] Deleting node ID: ${nodeId}`);
  userServices.removeFileFromAllUsers(nodeId);
  await _deleteFromFSServerRec(nodeId);
  _removeNodeFromFSRec(nodeId);
  _save();
}

async function patchNode(nodeId, { name, parentId, content }) {
  const node = fs.nodes.get(nodeId);
  if (!node) throw new Error("Node not found");

  if (name !== undefined) node.name = name;

  if (parentId !== undefined && parentId !== node.parentId) {
    if (node.parentId === null && parentId !== null) fs.topLevelNodes.delete(nodeId);
    else if (node.parentId !== null && parentId === null) fs.topLevelNodes.add(nodeId);

    if (node.parentId) {
      const oldParent = fs.nodes.get(node.parentId);
      if (oldParent instanceof DirectoryNode) oldParent.children.delete(nodeId);
    }
    if (parentId) {
      const newParent = fs.nodes.get(parentId);
      if (!(newParent instanceof DirectoryNode)) throw new Error("New parent is not a directory");
      newParent.children.add(nodeId);
    }
    node.parentId = parentId;
  }

  if (content !== undefined && node instanceof FileNode) {
    if (content.trim() === '') throw new Error("File content cannot be empty when patching.");
    let raw = await sendCommandAndReceiveRaw(`DELETE ${node.fileServerId}`);
    if (!raw.startsWith("204")) throw new Error("Failed to delete old content on file server");
    raw = await sendCommandAndReceiveRaw(`POST ${node.fileServerId} ${content}`);
    if (!raw.startsWith("201")) throw new Error("Failed to post new content to file server");
  }

  _save();
  return node;
}

function toggleFavorite(fileId, userId) {
  const user = userServices.getFullUser(userId);
  if (!user) throw new Error("User not found");
  const file = fs.nodes.get(fileId);
  if (!file) throw new Error("File not found");

  if (user.favorites.has(fileId)) {
    userServices.removeFavorite(userId, fileId);
    file.favoritedBy.delete(userId); // Update the file's favoritedBy set
    return false;
  }
  userServices.addFavorite(userId, fileId);
  file.favoritedBy.add(userId); // Update the file's favoritedBy set
  return true;
}

function getTopLevelFiles(userId) {
    _verifyTopLevelNodes(); // Safety-net
    return [...fs.topLevelNodes]
        .map(id => fs.nodes.get(id))
        .filter(node => node && node.ownerId === userId && !node.trashed);
}

function getFavoriteFiles(userId) {
    const user = userServices.getFullUser(userId);
    if (!user) return [];
    return [...user.favorites]
        .map(id => fs.nodes.get(id))
        .filter(node => node && !node.trashed && !user.trashed.has(node.id)); // Filter out deleted/trashed nodes
}

function getRecentFiles(userId) {
    const user = userServices.getFullUser(userId);
    if (!user) return [];
    return Array.from(user.recent.entries())
        .sort(([, tsA], [, tsB]) => tsB - tsA)
        .map(([fileId]) => fs.nodes.get(fileId))
        .filter(node => node && !node.trashed && !user.trashed.has(node.id)); // Filter out deleted/trashed nodes
}

function getSharedFiles(userId) {
    const user = userServices.getFullUser(userId);
    if (!user) return [];
    return [...user.shared]
        .map(id => fs.nodes.get(id))
        .filter(node => node && !node.trashed && !user.trashed.has(node.id) && node.permissions.has(userId)); // Filter out deleted/trashed nodes AND verify permissions
}

function getTrashedFiles(userId) {
    const user = userServices.getFullUser(userId);
    if (!user) return [];

    // 1. Files owned by user that are marked as trashed
    const ownedTrashed = Array.from(fs.nodes.values())
        .filter(node => node.ownerId === userId && node.trashed);

    // 2. Files shared with user that the user put in their personal trash
    const sharedTrashed = [...user.trashed]
        .map(id => fs.nodes.get(id))
        .filter(node => node); // Ensure node still exists

    // Combine and deduplicate
    const allTrashed = [...new Set([...ownedTrashed, ...sharedTrashed])];
    return allTrashed;
}

function getChildren(parentId, userId = null) {
  const directoryId = parentId || fs.root.id;
  const user = userId ? userServices.getFullUser(userId) : null;

  // Helper to filter out trashed files (global trash OR user specific trash)
  const isVisible = (node) => node && !node.trashed && (!user || !user.trashed.has(node.id));

  if (directoryId === null) {
    _verifyTopLevelNodes();
    return [...fs.topLevelNodes].map(id => fs.nodes.get(id)).filter(isVisible);
  }

  const dirNode = fs.nodes.get(directoryId);
  if (!dirNode) throw new Error('Directory not found');
  if (dirNode.type !== 'dir') throw new Error('Node is not a directory');
  return [...dirNode.children].map(id => fs.nodes.get(id)).filter(isVisible);
}

function nodeExists(nodeId) {
  return fs.nodes.has(nodeId);
}

function setTrashed(nodeId, userId, isTrashed) {
    const node = fs.nodes.get(nodeId);
    if (!node) throw new Error("Node not found");

    if (node.ownerId === userId) {
        // Owner is trashing/restoring -> Update global state
        node.trashed = isTrashed;
    } else {
        // Shared user is trashing/restoring -> Update personal view only
        if (isTrashed) {
            userServices.addToTrash(userId, nodeId);
        } else {
            userServices.removeFromTrash(userId, nodeId);
        }
    }
    
    // If restoring, ensure it's not in the user's trash set regardless of ownership
    if (!isTrashed) {
         userServices.removeFromTrash(userId, nodeId);
    }
}

async function searchPattern(pattern) {
  const nameMatchIds = Array.from(fs.nodes.values())
    .filter(node => node.name.includes(pattern))
    // Teammate's change: Case insensitive search + My change: Exclude trashed files
    .filter(node => node.name.toLowerCase().includes(pattern.toLowerCase()) && !node.trashed)
    .map(node => node.id);

  let contentMatchIds = [];
  try {
    const res = await sendCommandAndReceiveRaw(`SEARCH ${pattern}`);
    const boundaryIndex = res.indexOf("\n\n");
    const status = boundaryIndex !== -1 ? res.substring(0, boundaryIndex) : res;
    if (status.startsWith('200')) {
        let content = boundaryIndex !== -1 ? res.slice(boundaryIndex + 2) : "";
        content = content.trim();
        const fileServerIds = content ? content.split(' ') : [];
        contentMatchIds = fileServerIds.map(fId => fs.fileServerIdToNodeId.get(fId)).filter(id => {
            const node = id ? fs.nodes.get(id) : null;
            // Filter: exists, is file, not globally trashed
            return node && node.type === 'file' && !node.trashed;
        });
    }
  } catch (err) {
    console.error(`[LOG] Failed to find content matches from C++ server: ${err.message}`);
  }

  const allMatchNodeIds = [...new Set([...nameMatchIds, ...contentMatchIds])];
  return allMatchNodeIds.map(id => fs.nodes.get(id)).filter(node => node && !node.trashed);
}

function parseFileToJson(file) {
  const fileJson = { ...file};
  // Convert Set to Array
  fileJson.favoritedBy = Array.from(file.favoritedBy);
  // Convert Map to Object
  fileJson.permissions = {};
  for (let [userId, perms] of file.permissions.entries()) {
    fileJson.permissions[userId] = perms;
  }
  return fileJson;
}

module.exports = {
  createNode,
  getNodeById,
  deleteNode,
  getFileContent,
  patchNode,
  getChildren,
  nodeExists,
  toggleFavorite,
  getTopLevelFiles,
  getFavoriteFiles,
  getRecentFiles,
  getSharedFiles,
  getTrashedFiles,
  setTrashed,
  searchPattern,
  parseFileToJson,
};