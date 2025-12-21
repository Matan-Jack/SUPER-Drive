// services/userService.js
const { randomUUID } = require('crypto');
const User = require('../models/User');

// In-memory storage (Single Source of Truth)
const users = new Map();

function createUser({ username, password, name, image }) {
  const id = randomUUID();
  const user = new User({ id, username, password, name, image });
  users.set(id, user);
  return user;
}

function getUserById(id) {
  const { password, ...safeUser } = users.get(id);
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
  getUserById,
  findByCredentials,
  findByUsername
};
