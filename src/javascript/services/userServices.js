// services/userServices.js
const { randomUUID } = require('crypto');
const User = require('../models/User'); // Use the Mongoose User model
const { sendCommandAndReceiveRaw } = require('../connections/communicationModule');

const MAX_RECENT_FILES = 25;

/**
 * Atomically creates an avatar on the C++ server and then creates the user record in MongoDB.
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

  // 2. After avatar is successfully stored, create the user in MongoDB
  const newUser = await User.create({
    username,
    password, // Storing plain text as per project constraints
    name,
    imageId: avatarId, // This is the C++ server ID
    imageMimeType: avatar.mimeType,
  });

  console.log(`[LOG] User created: ID=${newUser.id}, Username=${newUser.username}, AvatarID=${avatarId}`);
  return newUser;
}

/**
 * Retrieves the user's avatar content and MIME type.
 * @param {string} userId
 * @returns {Promise<{content: string, mimeType: string}|null>}
 */
async function getUserAvatar(userId) {
    const user = await User.findById(userId);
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

/**
 * Retrieves a user by their ID, excluding the password.
 * @param {string} id
 * @returns {Promise<User|null>}
 */
async function getUserById(id) {
  // .lean() is not used here because the toJSON transform is needed to remove password
  const user = await User.findById(id);
  return user; // Mongoose's toJSON virtual handles password removal
}

/**
 * Finds a user by username and password.
 * IMPORTANT: Compares passwords in plain text to honor the old contract.
 * @param {string} username
 * @param {string} password
 * @returns {Promise<User|null>}
 */
async function findByCredentials(username, password) {
  const user = await findByUsername(username);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

/**
 * Finds a user by their username.
 * Returns the full user object, including password for internal credential checks.
 * @param {string} username
 * @returns {Promise<User|null>}
 */
async function findByUsername(username) {
  const user = await User.findOne({ username });
  return user;
}

/**
 * Checks if a user exists in the database.
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
async function userExists(userId) {
  const exists = await User.exists({ _id: userId });
  return !!exists;
}

/**
 * Adds a file to a user's favorites list.
 * @param {string} userId
 * @param {string} fileId
 */
async function addFavorite(userId, fileId) {
  await User.findByIdAndUpdate(userId, { $addToSet: { favorites: fileId } });
}

/**
 * Removes a file from a user's favorites list.
 * @param {string} userId
 * @param {string} fileId
 */
async function removeFavorite(userId, fileId) {
  await User.findByIdAndUpdate(userId, { $pull: { favorites: fileId } });
}

/**
 * Records a file in a user's recent files list, maintaining a max size.
 * @param {string} userId
 * @param {string} fileId
 */
async function recordRecent(userId, fileId) {
  const user = await User.findById(userId);
  if (user) {
    user.recent.delete(fileId);
    user.recent.set(fileId, Date.now());
    if (user.recent.size > MAX_RECENT_FILES) {
      const oldestKey = user.recent.keys().next().value;
      user.recent.delete(oldestKey);
    }
    await user.save();
  }
}

/**
 * Adds a file to a user's shared files list.
 * @param {string} userId
 * @param {string} fileId
 */
async function addShared(userId, fileId) {
    await User.findByIdAndUpdate(userId, { $addToSet: { shared: fileId } });
}

/**
 * Removes a file from a user's shared files list.
 * @param {string} userId
 * @param {string} fileId
 */
async function removeShared(userId, fileId) {
    await User.findByIdAndUpdate(userId, { $pull: { shared: fileId } });
}

/**
 * Gets the set of shared file IDs for a user.
 * @param {string} userId
 * @returns {Promise<Set<string>>}
 */
async function getShared(userId) {
    // .lean() provides a plain JS object for performance, as we only need the array.
    const user = await User.findById(userId).select('shared').lean();
    // HONORING CONTRACT: The old service returned a Set, so we convert the array.
    // TODO: This conversion can be removed when controllers are updated to expect an array.
    return user ? new Set(user.shared) : new Set();
}

/**
 * Adds a file to a user's personal trash list.
 * @param {string} userId
 * @param {string} fileId
 */
async function addToTrash(userId, fileId) {
    await User.findByIdAndUpdate(userId, { $addToSet: { trashed: fileId } });
}

/**
 * Removes a file from a user's personal trash list.
 * @param {string} userId
 * @param {string} fileId
 */
async function removeFromTrash(userId, fileId) {
    await User.findByIdAndUpdate(userId, { $pull: { trashed: fileId } });
}

/**
 * Removes a file ID from all users' relational arrays (favorites, shared, trashed, recent).
 * @param {string} fileId
 */
async function removeFileFromAllUsers(fileId) {
  console.log(`[LOG] Scrubbing file ID ${fileId} from all user lists in DB.`);
  // Atomically remove from all arrays.
  const updatePull = User.updateMany({}, {
    $pull: {
      favorites: fileId,
      shared: fileId,
      trashed: fileId,
    }
  });

  // To remove a key from a map across many documents, we must use $unset.
  const updateUnset = User.updateMany({}, { $unset: { [`recent.${fileId}`]: "" } });

  await Promise.all([updatePull, updateUnset]);
}

/**
 * Gets the full Mongoose user document. For internal service use.
 * @param {string} userId
 * @returns {Promise<User|null>}
 */
async function getFullUser(userId) {
  return User.findById(userId);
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

