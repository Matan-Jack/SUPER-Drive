const userServices = require('./userServices');
const File = require('../models/File');
const mongoose = require('mongoose');
const fileServices = require('./fileServices');

/**
 * Retrieves the permissions map for a given file.
 */
async function getPermissions(fileId) {
  const file = await File.findById(fileId).select('permissions');
  return file ? file.permissions : null;
}

/**
 * Checks if a user has any explicit permissions set on a file.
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
 * After a user's permission is revoked from a directory, this function scans the
 * directory's descendants. It finds any files the user has favorited and removes
 * the favorite link if the user's access was only through inheritance.
 * @private
 */
async function _cleanupDanglingFavorites(directoryId, userId) {
    const [descendantIds, user] = await Promise.all([
        fileServices._findAllDescendantIds(directoryId),
        userServices.getFullUser(userId)
    ]);

    if (!descendantIds.length || !user.favorites.length) return;

    const userFavoriteIds = new Set(user.favorites.map(id => id.toString()));

    const cleanupPromises = descendantIds
        .filter(descId => userFavoriteIds.has(descId.toString())) // Find which descendants are favorited
        .map(async (favId) => { // Map them to a cleanup promise
            const stillHasAccess = await checkPermissions(favId, userId, 'read');
            if (!stillHasAccess) {
                // If access is gone, remove the favorite link
                await userServices.removeFavorite(userId, favId);
            }
        });

    await Promise.all(cleanupPromises);
}


/**
 * Deletes a user's permissions from a file. If the file is a directory, this function
 * also cleans up dangling favorites for any descendant files to which the user loses access.
 */
async function deletePermissions(fileId, userId) {
  // Step 1: Get the node's type before doing anything else.
  const node = await File.findById(fileId).select('type').lean();
  if (!node) return; // Node doesn't exist, nothing to do.

  // Step 2: Perform the original atomic permission removal on the target node.
  await Promise.all([
    File.findByIdAndUpdate(fileId, { 
      $unset: { [`permissions.${userId}`]: "" },
      $pull: { favoritedBy: userId }
    }), 
    userServices.removeShared(userId, fileId),
    userServices.removeFavorite(userId, fileId),
  ]);

  // Step 3: If it's a directory, trigger the cleanup logic.
  if (node.type === 'dir') {
    await _cleanupDanglingFavorites(fileId, userId);
  }
}

/**
 * Validates the format of a permissions array.
 */
function validPermissions(permissions) {
  return Array.isArray(permissions) && permissions.every((perm) => typeof perm === 'string');
}

/**
 * Checks if a user has a required permission on a file by fetching the file and all its ancestors
 * in a single, efficient database query using $graphLookup.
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