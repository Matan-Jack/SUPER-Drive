const { randomUUID } = require('crypto');
const {FileNode, DirectoryNode, ImageNode} = require('../models/File');
const { FileSystem } = require('../models/FileSystem');
const { sendCommandAndReceiveRaw } = require('./communicationModule');

// In-memory storage (Single Source of Truth)
const fs = new FileSystem()

// lastAccessedAt helpers
function touchAccessByNode(node) {
  if (node) node.lastAccessedAt = Date.now();
}

function touchAccess(id) {
  // Updates lastAccessedAt timestamp when a node is opened or interacted with
  // Used for "Recent" view ordering
  const node = fs.getNodeById(id);
  if (node) node.lastAccessedAt = Date.now();
  return node;
}

// flags per user helpers
const VALID_FLAGS = new Set(["star", "trash"]);

function peekNodeById(id) {
  return fs.getNodeById(id);
}

function getUserFlagSet(node, userId) {
  if (!node.flagsByUser) node.flagsByUser = new Map();
  let s = node.flagsByUser.get(userId);
  if (!s) {
    s = new Set();
    node.flagsByUser.set(userId, s);
  }
  return s;
}

function hasFlag(node, userId, flag) {
  // Checks whether a specific user has a given flag on the node
  const s = node.flagsByUser?.get(userId);
  return s ? s.has(flag) : false;
}

function addFlag(nodeId, userId, flag) {
  // Adds a per-user flag to a node (e.g. star / trash)
  if (!VALID_FLAGS.has(flag)) throw new Error("Invalid flag");
  const node = fs.getNodeById(nodeId);
  if (!node) throw new Error("Node not found");
  const set = getUserFlagSet(node, userId);
  set.add(flag);
  return node;
}

function removeFlag(nodeId, userId, flag) {
  // Removes a per-user flag from a node
  if (!VALID_FLAGS.has(flag)) throw new Error("Invalid flag");
  const node = fs.getNodeById(nodeId);
  if (!node) throw new Error("Node not found");
  const set = getUserFlagSet(node, userId);
  set.delete(flag);
  return node;
}

function collectSubtreeNodes(rootDirId) {
  // Collects all nodes under a directory (DFS traversal)
  const root = fs.getNodeById(rootDirId);
  if (!root || root.type !== "dir") return [];

  const out = [];
  const stack = [root];
  const visited = new Set();

  while (stack.length) {
    const cur = stack.pop();
    if (!cur || visited.has(cur.id)) continue;
    visited.add(cur.id);

    out.push(cur);

    if (cur.type === "dir") {
      for (const childId of cur.children) {
        const child = fs.getNodeById(childId);
        if (child) stack.push(child);
      }
    }
  }
  out.shift()
  return out;
} 

async function createFile({ name, parentId, ownerId: ownerID, content, type, mimeType }) {
  const id = randomUUID();
  const fId = randomUUID();

  // Both text and Base64 images use the same C++ command
  const raw = await sendCommandAndReceiveRaw(`POST ${fId} ${content}`);

  if (raw.startsWith("201")) {
    let node;

    if (type === 'image') {
      // Create ImageNode with the mimeType metadata
      node = new ImageNode(id, name, parentId, ownerID, fId, mimeType);
    } else {
      // Create standard FileNode
      node = new FileNode(id, name, parentId, ownerID, fId);
    }
    //create counts as "recent"
    touchAccessByNode(node);

    fs.addNode(node);
    return node;

  } else {
    throw new Error(`File Server Error: ${raw}`);
  }
}

async function createDir({ name, parentId, ownerId: ownerID }) {
  const id = randomUUID();
  // Correctly pass ownerID to the constructor
  const dir = new DirectoryNode(id, name, parentId, ownerID);

  //create counts as "recent"
  touchAccessByNode(dir);

  fs.addNode(dir);
  return dir;
};

async function getFileContent(id) {
  const file = fs.getNodeById(id);
  
  // Validate the file
  if (!file) throw new Error("File node not found");
  if (!(file instanceof FileNode)) throw new Error("Node is not a file");

  //open counts as "recent"
  touchAccessByNode(file);

  // Retrieve content from the file server
  const raw = await sendCommandAndReceiveRaw(`GET ${file.fileServerId}`);
  if (raw.startsWith("404")) throw new Error("File not found");
  if (!raw.startsWith("200")) throw new Error("Internal Server Error");

  // Using our safer boundary search
  const boundaryIndex = raw.indexOf("\n\n");
  if (boundaryIndex === -1) throw new Error("Internal Server Error");
  
  const content = raw.slice(boundaryIndex + 2); // The content after the \n\n

  // Return content as-is for images (Base64), trim for text files
  return content.trim();
}


function getFileById(id) {
  const node= fs.getNodeById(id);
  //open counts as "recent"
  if (node) touchAccessByNode(node);
  return node;
}

async function deleteNode(id) {
  await deleteRec(id); // Remove recursive all files from Files Server
  fs.removeNode(id); // Model removes structure
}

async function deleteRec(id) {
  const node = fs.getNodeById(id);
  if (!node) return;

  if (node instanceof FileNode) {
    const raw = await sendCommandAndReceiveRaw(`DELETE ${node.fileServerId}`);
    if (!raw.startsWith("204")) {
      console.error(`Failed deletion of file ${node.id}: ${raw}`);
    }
  } 
  else if (node.type === "dir") {
    // Copy children to avoid mutation during iteration
    for (const childId of [...node.children]) {
      await deleteRec(childId);
    }
  }
}

async function patchContent(id, content) {
  const file = getFileById(id);
  if (!file)  throw new Error("No such file");
  if (!(file instanceof FileNode)) throw new Error("Node is not a file");

  // edit counts as "recent"
  touchAccessByNode(file);

  // Delete existing file from file server
  let raw = await sendCommandAndReceiveRaw(`DELETE ${file.fileServerId}`);
  if (!raw.startsWith("204")) {
    throw new Error("Failed to delete old content");
  }

  // Recreate file with new content
  raw = await sendCommandAndReceiveRaw(`POST ${file.fileServerId} ${content}`);

  if (!raw.startsWith("201")) {
    throw new Error("Failed to recreate file");
  }
}
function nodeExists(id) {
  return fs.nodes.has(id);
}
function getChildren(dirId) {
  // Default to root if no ID provided
  const directoryId = dirId || fs.root.id;
  const dirNode = fs.getNodeById(directoryId);

  if (!dirNode) throw new Error('Directory not found');
  if (dirNode.type !== 'dir') throw new Error('Node is not a directory');

  // entering a directory counts as "recent"
  touchAccessByNode(dirNode); 

  // Convert children IDs to node objects
  return [...dirNode.children].map(id => fs.getNodeById(id)).filter(node => node);
}

function findMatchNmaes(pattern) {
  const matchNames = [...fs.nodes.entries()]
                    .filter(([id, file]) => file.name.includes(pattern))
                    .map(([id]) => id);
  return matchNames
}

// Searches for files whose content contains the pattern by querying the file server.
// Returns an array of matching node IDs.
async function findMatchContent(pattern) {
  const res = await sendCommandAndReceiveRaw(`SEARCH ${pattern}`);
  
  // Using our safer boundary search instead of split
  const boundaryIndex = res.indexOf("\n\n");
  const status = boundaryIndex !== -1 ? res.substring(0, boundaryIndex) : res;
  let content = boundaryIndex !== -1 ? res.slice(boundaryIndex + 2) : "";

  if (status.startsWith('200')) {
    content = content.trim(); 
    const fileServerIds = content ? content.split(' ') : [];

    const matchContentNodeIds = fileServerIds
      .map(fId => {
        const id = fs.mapFidToId(fId); // Get the Node ID
        if (!id) return null;
        
        const node = fs.getNodeById(id); // Retrieve the actual Node object
        
        // FILTER LOGIC:
        // Only return the ID if the node exists and is NOT an image
        // We only want to search within text files.
        if (node && node.type === 'file') return id;
        return null;
      })
      .filter(id => id !== null); // Remove the nulls (images and missing nodes)

    return matchContentNodeIds;
  }
  else throw new Error(status);
}

// Searches for a pattern in both file names and file content.
// Returns a de-duplicated array of full node objects that match.
async function searchPattern(pattern) {
  // Find matches in node names (returns node IDs)
  const matchNameNodeIds = findMatchNmaes(pattern);

  // Find matches in file content (returns node IDs after conversion)
  let matchContentNodeIds = [];
  try {
    matchContentNodeIds = await findMatchContent(pattern); // Now directly returns node IDs
  } catch (err) {
    console.error(`Faild find match content: ${err}`);
  }

  // Merge the two lists of node IDs, removing duplicates.
  const allMatchNodeIds = [...new Set([...matchNameNodeIds, ...matchContentNodeIds])];

  // Convert the final list of node IDs into node objects.
  const matchFiles = allMatchNodeIds
                    .map(id => getFileById(id)) // Get all the files
                    .filter(file => file) // Filter out all nulls and undefinds if some files did not found
  return matchFiles;
}

module.exports = {
  createFile,
  createDir,
  getFileById, 
  nodeExists,
  deleteNode,
  getFileContent,
  patchContent, 
  getChildren,
  searchPattern,
  touchAccess,
  hasFlag,
  addFlag,
  removeFlag,
  collectSubtreeNodes,
  peekNodeById,
};
