const userServices = require('./userServices');
const File = require('../models/File');

/**
 * Retrieves the permissions map for a given file.
 * @param {string} fileId
 * @returns {Promise<Map<string, string[]>|null>}
 */
async function getPermissions(fileId) {
  const file = await File.findById(fileId).select('permissions').lean();
  return file ? file.permissions : null;
}

/**
 * Checks if a user has any explicit permissions set on a file.
 * @param {string} fileId
 * @param {string} userId
 * @returns {Promise<boolean>}
 */
async function hasPermissions(fileId, userId) {
  const file = await File.findById(fileId).select('permissions').lean();
  // Mongoose .lean() returns a plain object, but the map is still a map.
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
 * Checks if a user has a required permission on a file, traversing up the folder hierarchy.
 * @param {string} fileId
 * @param {string} userId
 * @param {string} requiredPermission
 * @returns {Promise<boolean>}
 */
async function checkPermissions(fileId, userId, requiredPermission) {
  let currentId = fileId;

  while (currentId) {
    const file = await File.findById(currentId).select('ownerId parentId permissions').lean();
    if (!file) return false; // Node doesn't exist

    // 1. Owner has all permissions
    if (String(file.ownerId) === String(userId)) return true;
    
    // 2. Check for explicit permission on this node
    const userPermissions = file.permissions.get(userId);
    if (userPermissions && userPermissions.includes(requiredPermission)) return true;

    // 3. Move to the parent node for the next iteration
    currentId = file.parentId;
  }

  // Reached the top of the hierarchy with no permissions found
  return false;
}

module.exports = {
  getPermissions,
  setPermissions,
  deletePermissions,
  validPermissions,
  checkPermissions,
  hasPermissions
};