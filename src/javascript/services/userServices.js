// services/userService.js
const { randomUUID } = require('crypto');
const User = require('../models/User');

// In-memory storage (Single Source of Truth)
const users = new Map();

function createUser({ username, password, name, imageId }) {
  const id = randomUUID();
  const user = new User({ id, username, password, name, imageId });
  users.set(id, user);
  return user;
}

function updateUserDirs(userId, { homeDirId, trashDirId, starDirId }) {
  const u = users.get(userId);
  if (!u) return null;
  u.homeDirId = homeDirId;
  u.trashDirId = trashDirId;
  u.starDirId = starDirId;
  return u;
}

function addSharedNode(userId, nodeId) {
  const u = users.get(userId);
  if (!u) return false;
  if (!u.sharedWithMe) u.sharedWithMe = new Set();
  u.sharedWithMe.add(nodeId);
  return true;
}

function removeSharedNode(userId, nodeId) {
  const u = users.get(userId);
  if (!u) return false;
  if (!u.sharedWithMe) u.sharedWithMe = new Set();
  u.sharedWithMe.delete(nodeId);
  return true;
}

function getSharedNodeIds(userId) {
  const u = users.get(userId);
  if (!u || !u.sharedWithMe) return [];
  return [...u.sharedWithMe];
}

function getUserById(id) {
  const user = users.get(id);
  if (!user) {
    return null;
  }
  const { password, ...safeUser } = user;
  return safeUser;
}

function userExists(Id) {
  return users.has(Id);
}

function findByCredentials(username, password) {
  for (const user of users.values()) {
    if (user.username === username && user.password === password) {
      return user;
    }
  }
  return null;
}

function findByUsername(username) {
  for (const user of users.values()) {
    if (user.username === username) {
      return user;
    }
  }
  return null;
}

module.exports = {
  createUser,
  updateUserDirs,
  addSharedNode,
  removeSharedNode,
  getSharedNodeIds,
  getUserById,
  findByCredentials,
  findByUsername,
  userExists
};
