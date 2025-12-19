const { randomUUID } = require('crypto');
const User = require('../models/File');

// In-memory storage (Single Source of Truth)
const files = new Map();

function createFile({ name, path, ownerId, permissions, isPublic, content }) {
  const id = randomUUID();
  const file = new File({ id, name, path, ownerId, permissions, isPublic, content });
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
