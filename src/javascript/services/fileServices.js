const { randomUUID } = require('crypto');
const {FileNode, DirectoryNode} = require('../models/File');
const { FileSystem } = require('../models/FileSystem');
const { sendCommandAndReceiveRaw } = require('./communicationModule');

// In-memory storage (Single Source of Truth)
const fs = new FileSystem()

async function createFile({ name, parentId, ownerId: ownerID, content }) {
  const id = randomUUID();
  const fId = randomUUID();
  const raw = await sendCommandAndReceiveRaw(`POST ${fId} ${content}`);
  if (raw.startsWith("201")) {  
    // Correctly pass ownerID to the constructor
    const file = new FileNode(id, name, parentId, ownerID, fId);
    fs.addNode(file);
    return file;
  } else throw new Error(`File Server: ${raw}`)
};

async function createDir({ name, parentId, ownerId: ownerID }) {
  const id = randomUUID();
  // Correctly pass ownerID to the constructor
  const dir = new DirectoryNode(id, name, parentId, ownerID);

  fs.addNode(dir);
  return dir;
}

async function getFileContent(id) {
  const file = fs.getNodeById(id);

  if (!file) throw new Error("File node not found");
  if (file.type !== "file") throw new Error("Node is not a file");

  const raw = await sendCommandAndReceiveRaw(`GET ${file.fileServerId}`);

  if (raw.startsWith("404")) throw new Error("File not found");
  if (!raw.startsWith("200")) throw new Error("Internal Server Error");

  // Extract content after the first double newline
  const parts = raw.split("\n\n");
  const content = parts[1] || "";

  return content.trim();
}


function getFileById(id) {
  return fs.getNodeById(id);
}

async function deleteNode(id) {
  await deleteRec(id); // Remove recursive all files from Files Server
  fs.removeNode(id); // Model removes structure
}

async function deleteRec(id) {
  const node = fs.getNodeById(id);
  if (!node) return;

  if (node.type === "file") {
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
  if (!file) {
    throw new Error("No such file");
  }

  // File content must be exactly one line
  const singleLineContent = content.split('\n')[0];

  // Delete existing file from file server
  let raw = await sendCommandAndReceiveRaw(`DELETE ${file.fileServerId}`);
  if (!raw.startsWith("204")) {
    throw new Error("Failed to delete old content");
  }

  // Recreate file with new content
  raw = await sendCommandAndReceiveRaw(
    `POST ${file.fileServerId} ${singleLineContent}`
  );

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
  let [status, content] = res.split('\n\n');
  if (status.startsWith('200')) {
    content = content.trimEnd() // Remove trailing whitespaces
    const fileServerIds = content ? content.split(' ') : [];
    // Use the new, fast conversion method from FileSystem to get node IDs
    const matchContentNodeIds = fileServerIds
      .map(fileServerId => fs.mapFidToId(fileServerId))
      .filter(id => id); // Filter out any undefined/null IDs
    return matchContentNodeIds;
  } else {
    throw new Error(status);
  }
}

// Searches for a pattern in both file names and file content.
// Returns a de-duplicated array of full node objects that match.
async function searchPattern(pattern) {
  // 1. Find matches in node names (returns node IDs)
  const matchNameNodeIds = findMatchNmaes(pattern);

  // 2. Find matches in file content (returns node IDs after conversion)
  let matchContentNodeIds = [];
  try {
    matchContentNodeIds = await findMatchContent(pattern); // Now directly returns node IDs
  } catch (err) {
    console.error(`Faild find match content: ${err}`);
  }

  // 3. Merge the two lists of node IDs, removing duplicates.
  const allMatchNodeIds = [...new Set([...matchNameNodeIds, ...matchContentNodeIds])];

  // 4. Convert the final list of node IDs into node objects.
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
  searchPattern
};
