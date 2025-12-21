const { randomUUID } = require('crypto');
const {FileNode, DirectoryNode} = require('../models/File');
const { FileSystem } = require('../models/FileSystem');
const { sendCommandAndReceiveRaw } = require('./communicationModule');
const { error } = require('console');

// In-memory storage (Single Source of Truth)
const fs = new FileSystem()

async function createFile({ name, parentId, ownerId, content }) {
  const id = randomUUID();
  const fId = randomUUID();
  const raw = await sendCommandAndReceiveRaw(`POST ${fId} ${content}`);
  if (raw === "201 Created") {  
    const file = new FileNode(id, name, parentId, ownerId, fId);
    fs.addNode(file);
    return file;
  } else throw new Error(`File Server: ${raw}`)
};

async function createDir({ name, parentId, ownerId }) {
  const id = randomUUID();
  const dir = new DirectoryNode(id, name, parentId, ownerId);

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

  // File content is exactly one line
  const singleLineContent = content.split('\n')[0];

  // Delete existing file from file server
  let raw = await sendCommandAndReceiveRaw(`DELETE ${file.fileServerId}`);
  if (!raw.startsWith("204")) {
    throw new Error("Failed to delete old content");
  }

  // Recreate file with new content (single line only)
  raw = await sendCommandAndReceiveRaw(
    `POST ${file.fileServerId} ${singleLineContent}`
  );

  if (!raw.startsWith("201")) {
    throw new Error("Failed to recreate file");
  }
}


function nodeExist(id) {
  return id in fs.nodes;
}
function getChildren(dirId) {
  // Default to root if no ID provided
  const directoryId = dirId || fs.root.id;
  const dirNode = fs.getNodeById(directoryId);

  if (!dirNode) throw new Error('Directory not found');
  if (dirNode.type !== 'dir') throw new Error('Node is not a directory');

  // Convert children IDs to node objects
  return [...dirNode.children].map(id => fs.getNodeById(id));
}

function fileExists(id) {
  return files.has(id);
}

module.exports = {
  createFile,
  createDir,
  getFileById, 
  nodeExist, 
  deleteNode,
  getFileContent,
  patchContent, 
  getChildren
};
