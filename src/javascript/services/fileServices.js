// services/fileServices.js
const { randomUUID } = require('crypto');
const File = require('../models/File');
const User = require('../models/User');
const { sendCommandAndReceiveRaw } = require('../connections/communicationModule');
const userServices = require('./userServices'); // Import user services

// --- Helper Functions ---

/**
 * Recursively finds all descendant node IDs for a given directory ID.
 * @param {string} directoryId The ID of the directory to start from.
 * @returns {Promise<string[]>} A flat array of all descendant IDs.
 */
async function _findAllDescendantIds(directoryId) {
    const children = await File.find({ parentId: directoryId }).select('_id type');
    let allIds = [];
    for (const child of children) {
        allIds.push(child._id);
        if (child.type === 'dir') {
            const grandChildrenIds = await _findAllDescendantIds(child._id);
            allIds = allIds.concat(grandChildrenIds);
        }
    }
    return allIds;
}

// --- Public Service Functions ---

async function createNode({ name, parentId, ownerId, type, content, mimeType }) {
  const validTypes = ['dir', 'file', 'image'];
  if (!validTypes.includes(type)) {
    throw new Error(`Invalid node type: ${type}. Must be one of ${validTypes.join(', ')}`);
  }

  const data = { name, parentId, ownerId, type };

  if (type === 'file' || type === 'image') {
    if (!content || content.trim() === '') throw new Error("File content cannot be empty.");
    const fileServerId = randomUUID();
    const raw = await sendCommandAndReceiveRaw(`POST ${fileServerId} ${content}`);
    if (!raw.startsWith("201")) throw new Error(`File Server Error creating file content: ${raw}`);
    
    data.fileServerId = fileServerId;
    if (type === 'image') {
        data.mimeType = mimeType;
    }
  }

  const newNode = await File.create(data);

  if (parentId) {
    await File.findByIdAndUpdate(parentId, { $push: { children: newNode._id } });
  }

  console.log(`[LOG] Node created: Type=${type}, Name=${name}, ID=${newNode.id}, ParentID=${parentId}`);
  return newNode;
}

async function getNodeById(id) {
  return File.findById(id);
}

async function getFileContent(fileId) {
  const file = await File.findById(fileId).lean();
  if (!file) throw new Error("File node not found");
  if (!file.fileServerId) throw new Error("Node is not a file and has no content");

  const raw = await sendCommandAndReceiveRaw(`GET ${file.fileServerId}`);
  if (raw.startsWith("404")) throw new Error("File content not found on server");
  if (!raw.startsWith("200")) throw new Error("Internal File Server Error");

  const boundaryIndex = raw.indexOf("\n\n");
  if (boundaryIndex === -1) throw new Error("File Server Response Format Error");
  return raw.slice(boundaryIndex + 2);
}

async function deleteNode(nodeId) {
    const topNode = await File.findById(nodeId).select('_id parentId').lean();
    if (!topNode) return;

    console.log(`[LOG] Deleting node ID: ${nodeId}`);

    const allIdsToDelete = [nodeId, ...await _findAllDescendantIds(nodeId)];
    
    // 1. Get all nodes to be deleted to find their fileServerIds
    const nodesToDelete = await File.find({ _id: { $in: allIdsToDelete } }).select('fileServerId').lean();
    const fileServerIdsToDelete = nodesToDelete
        .map(n => n.fileServerId)
        .filter(id => id); // Filter out undefined/null IDs (directories)

    // 2. Delete file content from C++ server in parallel
    await Promise.all(
        fileServerIdsToDelete.map(fsId => sendCommandAndReceiveRaw(`DELETE ${fsId}`))
    );

    // 3. Remove file IDs from all user collections
    const userUpdateOps = {
        $pull: {
            favorites: { $in: allIdsToDelete },
            shared: { $in: allIdsToDelete },
            trashed: { $in: allIdsToDelete },
        },
        $unset: {}
    };
    // Dynamically build the $unset command for each file to be removed from the recent map
    allIdsToDelete.forEach(id => {
        userUpdateOps.$unset[`recent.${id}`] = "";
    });
    await User.updateMany({}, userUpdateOps);


    // 4. Delete all nodes from MongoDB
    await File.deleteMany({ _id: { $in: allIdsToDelete } });

    // 5. Unlink from parent
    if (topNode.parentId) {
        await File.findByIdAndUpdate(topNode.parentId, { $pull: { children: nodeId } });
    }
}

async function patchNode(nodeId, { name, parentId, content }) {
  const node = await File.findById(nodeId);
  if (!node) throw new Error("Node not found");

  if (name !== undefined) {
      node.name = name;
  }

  if (parentId !== undefined && parentId !== String(node.parentId)) {
    // Unlink from old parent
    if (node.parentId) {
        await File.findByIdAndUpdate(node.parentId, { $pull: { children: node._id } });
    }
    // Link to new parent
    if (parentId) {
        const newParent = await File.findById(parentId);
        if (newParent.type !== 'dir') throw new Error("New parent is not a directory");
        newParent.children.push(node._id);
        await newParent.save();
    }
    node.parentId = parentId;
  }
  
  await node.save();

  if (content !== undefined && node.fileServerId) {
    if (content.trim() === '') throw new Error("File content cannot be empty when patching.");
    let raw = await sendCommandAndReceiveRaw(`DELETE ${node.fileServerId}`);
    if (!raw.startsWith("204")) throw new Error("Failed to delete old content on file server");
    raw = await sendCommandAndReceiveRaw(`POST ${node.fileServerId} ${content}`);
    if (!raw.startsWith("201")) throw new Error("Failed to post new content to file server");
  }

  return node;
}

async function toggleFavorite(fileId, userId) {
  const user = await userServices.getFullUser(userId);
  if (!user) throw new Error("User not found");
  const file = await File.findById(fileId);
  if (!file) throw new Error("File not found");

  const isFavorited = user.favorites.some(favId => favId.equals(fileId));

  // Two-Way Sync with Promise.all as per refactor_rules.md
  if (isFavorited) {
    await Promise.all([
        userServices.removeFavorite(userId, fileId),
        File.findByIdAndUpdate(fileId, { $pull: { favoritedBy: userId } })
    ]);
    return false;
  } else {
    await Promise.all([
        userServices.addFavorite(userId, fileId),
        File.findByIdAndUpdate(fileId, { $addToSet: { favoritedBy: userId } })
    ]);
    return true;
  }
}

async function getTopLevelFiles(userId) {
    return await File.find({ ownerId: userId, parentId: null, trashed: false });
}

async function getFavoriteFiles(userId) {
    const user = await userServices.getFullUser(userId);
    if (!user) return [];
    
    const favoritedAndVisible = user.favorites.filter(favId => !user.trashed.some(trashId => trashId.equals(favId)));
    
    return await File.find({
        _id: { $in: favoritedAndVisible },
        trashed: false // Ensure file itself is not globally trashed
    });
}

async function getRecentFiles(userId) {
    const user = await userServices.getFullUser(userId);
    if (!user || user.recent.size === 0) return [];
    
    const sortedRecentIds = [...user.recent.entries()]
        .sort(([, tsA], [, tsB]) => tsB - tsA)
        .map(([fileId]) => fileId)
        .filter(recentId => !user.trashed.some(trashId => trashId.equals(recentId)));

    const files = await File.find({
        _id: { $in: sortedRecentIds },
        trashed: false
    }).lean();

    // Preserve the sorted order from the 'recent' map
    const fileMap = new Map(files.map(f => [f._id.toString(), f]));
    return sortedRecentIds.map(id => fileMap.get(id)).filter(Boolean);
}

async function getSharedFiles(userId) {
    const user = await userServices.getFullUser(userId);
    if (!user) return [];

    const sharedAndVisible = user.shared.filter(sharedId => !user.trashed.some(trashId => trashId.equals(sharedId)));

    // PURPOSE: assuming permissionServices will be refactored to use DB.
    // For now, this check is incomplete as it relies on in-memory data.
    return await File.find({
        _id: { $in: sharedAndVisible },
        trashed: false
    });
}

async function getTrashedFiles(userId) {
    const user = await userServices.getFullUser(userId);
    if (!user) return [];

    const ownedTrashed = await File.find({ ownerId: userId, trashed: true });
    const sharedTrashedByUser = await File.find({ _id: { $in: user.trashed } });

    // Combine and deduplicate
    const allTrashedMap = new Map();
    [...ownedTrashed, ...sharedTrashedByUser].forEach(file => allTrashedMap.set(file.id, file));
    
    return Array.from(allTrashedMap.values());
}

async function getChildren(parentId) {
    const dirNode = await File.findById(parentId).select('children').lean();
    if (!dirNode) throw new Error('Directory not found');

    return await File.find({ _id: { $in: dirNode.children }, trashed: false });
}

async function nodeExists(nodeId) {
    const exists = await File.exists({ _id: nodeId });
    return !!exists;
}

async function setTrashed(nodeId, userId, isTrashed) {
    const node = await File.findById(nodeId);
    if (!node) throw new Error("Node not found");

    if (String(node.ownerId) === String(userId)) {
        // Owner is trashing/restoring -> Update global state
        node.trashed = isTrashed;
        await node.save();
    } else {
        // Shared user is trashing/restoring -> Update personal view only
        if (isTrashed) {
            await userServices.addToTrash(userId, nodeId);
        } else {
            await userServices.removeFromTrash(userId, nodeId);
        }
    }
    
    // If restoring, ensure it's not in the user's trash set regardless of ownership
    if (!isTrashed) {
         await userServices.removeFromTrash(userId, nodeId);
    }
}

async function searchPattern(pattern) {
    // 1. Find matches by name (case-insensitive)
    const nameMatches = await File.find({
        name: { $regex: pattern, $options: 'i' },
        trashed: false
    });

    // 2. Find matches by content via C++ server
    let contentMatches = [];
    try {
        const res = await sendCommandAndReceiveRaw(`SEARCH ${pattern}`);
        const boundaryIndex = res.indexOf("\n\n");
        const status = boundaryIndex !== -1 ? res.substring(0, boundaryIndex) : res;

        if (status.startsWith('200')) {
            let content = boundaryIndex !== -1 ? res.slice(boundaryIndex + 2) : "";
            content = content.trim();
            const fileServerIds = content ? content.split(' ') : [];
            
            if (fileServerIds.length > 0) {
                // PURPOSE: Efficiently find all files matching the returned C++ server IDs.
                contentMatches = await File.find({
                    fileServerId: { $in: fileServerIds },
                    trashed: false
                });
            }
        }
    } catch (err) {
        console.error(`[LOG] Failed to find content matches from C++ server: ${err.message}`);
    }

    // 3. Combine and deduplicate results
    const allMatchesMap = new Map();
    [...nameMatches, ...contentMatches].forEach(file => allMatchesMap.set(file.id, file));

    return Array.from(allMatchesMap.values());
}

function parseFileToJson(file) {
  // If it's a lean object, we manually build the final object.
  // If it's a Mongoose doc, .toJSON() will have run, but we still need to convert the permissions Map.
  const fileJson = file.toJSON ? file.toJSON() : { ...file, id: file._id.toString() };

  // HONORING CONTRACT: The client expects permissions as a plain object, not a Map.
  // This loop handles both Mongoose Map and a plain object from .lean().
  const permissionsObj = {};
  if (file.permissions) {
      for (let [userId, perms] of file.permissions.entries()) {
          permissionsObj[userId] = perms;
      }
  }
  fileJson.permissions = permissionsObj;
  
  // The 'favoritedBy' field is already an array in the schema, so no conversion is needed.
  // The 'id' virtual from the schema handles the id field.
  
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