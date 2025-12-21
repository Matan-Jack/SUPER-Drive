const { getFileById } = require('./fileServices');

function getPermissions(fileId) {
  const file = getFileById(fileId);
  return file ? file.permissions : null;
}

function getOwnerID(fileId) {
  const file = getFileById(fileId);
  return file ? file.ownerId : null;
}

/**
 * Creates a new permission entry for a given user (pId) on a file.
 * Fails if a permission entry for that user already exists.
 * @returns {boolean} True on success, false on failure.
 */
function setPermissions(fileId, pId, newPermissions) {
  const file = getFileById(fileId);
  // Fail if file not found or if permission already exists for this pId
  if (!file || pId in file.permissions) {
    return false;
  }
  file.permissions[pId] = newPermissions;
  return true;
}

/**
 * Updates an existing permission entry for a given user (pId) on a file.
 * Fails if a permission entry for that user does not exist.
 * @returns {boolean} True on success, false on failure.
 */
function updatePermissions(fileId, pId, permissionsToUpdate) {
  const file = getFileById(fileId);
  // Fail if file not found or if permission does NOT exist for this pId
  if (!file || !(pId in file.permissions)) {
    return false;
  }
  file.permissions[pId] = permissionsToUpdate;
  return true;
}

function removePermissions(fileId, pId) {
  const file = getFileById(fileId);
  if (file && pId in file.permissions) {
    delete file.permissions[pId];
    return true;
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