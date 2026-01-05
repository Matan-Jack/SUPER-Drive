const userService = require('./userServices');
const { peekNodeById } = require('./fileServices');

function getPermissions(fileId) {
  // Returns the permissions object of the file if it exists, otherwise null
  const file = peekNodeById(fileId);
  return file ? file.permissions : null;
}

function getOwnerID(fileId) {
  // Returns the ownerID of the file
  const file = peekNodeById(fileId);
  return file ? file.ownerID : null;
}

function syncSharedIndex(fileId, targetUserId, perms) {
  // Syncs the "Shared with me" index for a specific user
  // Assumes perms format: [canRead, canWrite]
  const hasAny = Array.isArray(perms) && (perms[0] === true || perms[1] === true);
  // If the user has at least one permission, ensure the file appears in their shared list
  if (hasAny) userService.addSharedNode(targetUserId, fileId);
  // If no permissions remain, remove the file from the shared list
  else userService.removeSharedNode(targetUserId, fileId);
}

/**
 * Creates a new permission entry for a given user (pId) on a file.
 * Fails if a permission entry for that user already exists.
 * @returns {boolean} True on success, false on failure.
 */
function setPermissions(fileId, pId, newPermissions) {
  const file = peekNodeById(fileId);
  // Fail if file not found or if permission already exists for this pId
  if (!file || file.permissions.has(pId)) {
    return false;
  }
  file.permissions.set(pId, newPermissions); // Changed to set for Map
  syncSharedIndex(fileId, pId, newPermissions);
  return true;
}

/**
 * Updates an existing permission entry for a given user (pId) on a file.
 * Fails if a permission entry for that user does not exist.
 * @returns {boolean} True on success, false on failure.
 */
function updatePermissions(fileId, pId, permissionsToUpdate) {
  const file = peekNodeById(fileId);
  // Fail if file not found or if permission does NOT exist for this pId
  if (!file || !file.permissions.has(pId)) {
    return false;
  }
  file.permissions.set(pId, permissionsToUpdate); // Changed to set for Map
  syncSharedIndex(fileId, pId, permissionsToUpdate);
  return true;
}

function removePermissions(fileId, pId) {
  const file = peekNodeById(fileId);
  if (file && file.permissions.has(pId)) {
    const removed = file.permissions.delete(pId);
    syncSharedIndex(fileId, pId, [false, false])
    return removed
  }
  return false;
}

// Validates that permissions is an array of two booleans.
// Valid permissions format: [Read: boolean, Write: boolean].
function validPermissions(permissions) {
  return Array.isArray(permissions) && 
    permissions.length === 2 &&
    typeof permissions[0] === 'boolean' &&
    typeof permissions[1] === 'boolean';
}

module.exports = {
  getPermissions,
  getOwnerID,
  setPermissions,
  updatePermissions,
  removePermissions,
  validPermissions
};