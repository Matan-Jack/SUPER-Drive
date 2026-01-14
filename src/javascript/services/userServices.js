// services/userServices.js
const { randomUUID } = require('crypto');
const User = require('../models/User');
const { sendCommandAndReceiveRaw } = require('../connections/communicationModule');

const users = new Map();
const MAX_RECENT_FILES = 25;

function _save() {
  // Placeholder for future persistence
}

/**
 * Atomically creates an avatar on the C++ server and then creates the user record.
 * @param {object} data
 * @param {string} data.username
 * @param {string} data.password
 * @param {string} data.name
 * @param {object} data.avatar
 * @param {string} data.avatar.mimeType
 * @param {string} data.avatar.content - Base64 content
 * @returns {Promise<User>} The newly created user object.
 */
async function createUser({ username, password, name, avatar }) {
  // 1. Create the avatar on the C++ server first
  const avatarId = randomUUID();
  const rawCommand = `POST ${avatarId} ${avatar.content}`;
  const response = await sendCommandAndReceiveRaw(rawCommand);

  if (!response.startsWith("201")) {
    throw new Error(`Failed to create avatar on file server: ${response}`);
  }

  // 2. After avatar is successfully stored, create the user object
  const user = new User({
    id: randomUUID(),
    username,
    password, // Storing plain text as per project constraints
    name,
    imageId: avatarId, // This is the C++ server ID
    imageMimeType: avatar.mimeType,
  });

  users.set(user.id, user);
  console.log(`[LOG] User created: ID=${user.id}, Username=${user.username}, AvatarID=${avatarId}`);
  _save();
  return user;
}

/**
 * Retrieves the user's avatar content and MIME type.
 * @param {string} userId
 * @returns {Promise<{content: string, mimeType: string}|null>}
 */
async function getUserAvatar(userId) {
    const user = users.get(userId);
    if (!user || !user.imageId) {
        return null;
    }

    const rawCommand = `GET ${user.imageId}`;
    const response = await sendCommandAndReceiveRaw(rawCommand);

    if (!response.startsWith("200")) {
        throw new Error(`Failed to get avatar content from file server: ${response}`);
    }

    const boundaryIndex = response.indexOf("\n\n");
    if (boundaryIndex === -1) {
        throw new Error("Invalid response format from file server for avatar content.");
    }
    const content = response.slice(boundaryIndex + 2);
    
    return { content, mimeType: user.imageMimeType };
}


function getUserById(id) {
  const user = users.get(id);
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function findByCredentials(username, password) {
  const user = findByUsername(username);
  if (user && user.password === password) {
    return user;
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

function userExists(userId) {
  return users.has(userId);
}

function addFavorite(userId, fileId) {
  const user = users.get(userId);
  if (user) {
    user.favorites.add(fileId);
    _save();
  }
}

function removeFavorite(userId, fileId) {
  const user = users.get(userId);
  if (user) {
    user.favorites.delete(fileId);
    _save();
  }
}

function recordRecent(userId, fileId) {
  const user = users.get(userId);
  if (user) {
    user.recent.delete(fileId);
    user.recent.set(fileId, Date.now());
    if (user.recent.size > MAX_RECENT_FILES) {
      const oldestKey = user.recent.keys().next().value;
      user.recent.delete(oldestKey);
    }
    _save();
  }
}

function addShared(userId, fileId) {
    const user = users.get(userId);
    if (user) {
        user.shared.add(fileId);
        _save();
    }
}

function removeShared(userId, fileId) {
    const user = users.get(userId);
    if (user) {
        user.shared.delete(fileId);
        _save();
    }
}

function getShared(userId) {
    const user = users.get(userId);
    return user ? user.shared : new Set();
}

function addToTrash(userId, fileId) {
    const user = users.get(userId);
    if (user) {
        user.trashed.add(fileId);
        _save();
    }
}

function removeFromTrash(userId, fileId) {
    const user = users.get(userId);
    if (user) {
        user.trashed.delete(fileId);
        _save();
    }
}

function removeFileFromAllUsers(fileId) {
  console.log(`[LOG] Scrubbing file ID ${fileId} from all user favorites, recents, and shared lists.`);
  for (const user of users.values()) {
    user.favorites.delete(fileId);
    user.recent.delete(fileId);
    user.shared.delete(fileId);
    user.trashed.delete(fileId);
  }
  _save();
}

function getFullUser(userId) {
  return users.get(userId);
}

module.exports = {
  createUser,
  getUserAvatar,
  getUserById,
  findByCredentials,
  findByUsername,
  userExists,
  addFavorite,
  removeFavorite,
  recordRecent,
  addShared,
  removeShared,
  getShared,
  addToTrash,
  removeFromTrash,
  removeFileFromAllUsers,
  getFullUser,
};

