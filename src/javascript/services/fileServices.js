const { randomUUID } = require('crypto');
const File = require('../models/File');
const { sendCommandAndReceiveRaw } = require('./communicationModule');

// In-memory storage (Single Source of Truth)
const files = new Map();

async function createFile({ name, type, parentId, ownerId }) {
  const id = randomUUID();
  const file = new File({ id, name, type, parentId, ownerId });
  
  files.set(id, file);
  return file;
};

function getFileById(id) {
  return files.get(id);
}

module.exports = {
  createFile,
  files,
  getFileById
};
