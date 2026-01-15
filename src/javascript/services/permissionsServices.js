const userServices = require('./userServices');
const File = require('../models/File');
const mongoose = require('mongoose');

/**
 * Retrieves the permissions map for a given file.
 * @param {string} fileId
 * @returns {Promise<Map<string, string[]>|null>}
 */
async function getPermissions(fileId) {
  const file = await File.findById(fileId).select('permissions');
  return file ? file.permissions : null;
}

/**
 * Checks if a user has any explicit permissions set on a file.
 * @param {string} fileId
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
async function hasPermissions(fileId, userId) {
  const file = await File.findById(fileId).select('permissions');
  return file ? file.permissions.has(userId) : false;
}

/**
 * Sets the permissions for a user on a file and syncs their shared list. (Two-Way Sync)
 * @param {string} fileId
 * @param {string} userId
 * @param {string[]} newPermissions
 */
async function setPermissions(fileId, userId, newPermissions) {
  if (!newPermissions || !validPermissions(newPermissions) || newPermissions.length === 0) {
    console.log(`[Permissions] Invalid permissions format: ${newPermissions}.`);
    return;
  }
  
  // Atomically update both the File and User documents
  await Promise.all([
    File.findByIdAndUpdate(fileId, { $set: { [`permissions.${userId}`]: newPermissions } }),
    userServices.addShared(userId, fileId)
  ]);
}

/**
 * Deletes a user's permissions from a file and cleans up their related lists. (Two-Way Sync)
 * @param {string} fileId
 * @param {string} userId
 */
async function deletePermissions(fileId, userId) {
  // Atomically update both the File and User documents
  await Promise.all([
    File.findByIdAndUpdate(fileId, { 
      $unset: { [`permissions.${userId}`]: "" }, // Remove from permissions map
      $pull: { favoritedBy: userId } // Also remove from favorites list
    }), 
    userServices.removeShared(userId, fileId),
    userServices.removeFavorite(userId, fileId),
  ]);
}

/**
 * Validates the format of a permissions array.
 * @param {any} permissions
 * @returns {boolean}
 */
function validPermissions(permissions) {
  return Array.isArray(permissions) && permissions.every((perm) => typeof perm === 'string');
}

/**
 * Checks if a user has a required permission on a file by fetching the file and all its ancestors
 * in a single, efficient database query using $graphLookup.
 * @param {string} fileId
 * @param {string} userId
 * @param {string} requiredPermission
 * @returns {Promise<boolean>}
 */
async function checkPermissions(fileId, userId, requiredPermission) {
  try {
    // The aggregation pipeline returns plain JavaScript objects.
    const results = await File.aggregate([
      // 1. Start with the specific file
      { $match: { _id: new mongoose.Types.ObjectId(fileId) } },
      // 2. Traverse up the parentId chain to get all ancestors
      {
        $graphLookup: {
          from: 'files',
          startWith: '$parentId',
          connectFromField: 'parentId',
          connectToField: '_id',
          as: 'ancestors'
        }
      }
    ]);

    // If the file doesn't exist, the aggregation returns an empty array
    if (results.length === 0) {
      return false;
    }

    const file = results[0];
    const allNodesToCheck = [file, ...file.ancestors];

    // 3. Check the file and all its ancestors in memory for permissions
    for (const node of allNodesToCheck) {
      // Owner has all permissions
      if (node.ownerId && node.ownerId.toString() === userId) {
        return true;
      }
      // Check for explicit permission. node.permissions is a plain object here.
      const userPermissions = node.permissions ? node.permissions[userId] : undefined;
      if (userPermissions && userPermissions.includes(requiredPermission)) {
        return true;
      }
    }

    // If the loop completes, no permission was found
    return false;

  } catch (error) {
    console.error(`Error in checkPermissions for fileId ${fileId}:`, error);
    return false; // Fail securely
  }
}

module.exports = {
  getPermissions,
  setPermissions,
  deletePermissions,
  validPermissions,
  checkPermissions,
  hasPermissions
};