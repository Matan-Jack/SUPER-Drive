const userService = require('./userServices');

// Lazy load fileServices to avoid circular dependency issues
const getFileService = () => require('./fileServices');

// Retrieves the permissions map for a given file
function getPermissions(fileId) {
  const file = getFileService().getNodeById(fileId);
  return file ? file.permissions : null;
}

// Checks if a user has any permissions set on a file
function hasPermissions(fileId, userId) {
  const file = getFileService().getNodeById(fileId);
  if (!file) return false;
  return file.permissions.has(userId);
}

// Syncs the shared files list for a user when permissions are set
function syncSharedFile(fileId, userId) {
  userService.addShared(userId, fileId);
}

// Syncs the shared files list for a user when permissions are removed
function syncRemoveFile(fileId, userId) {
  userService.removeShared(userId, fileId);
  userService.removeFavorite(userId, fileId);
}

// Sets permissions for a user on a file
function setPermissions(fileId, userId, newPermissions) {
  const file = getFileService().getNodeById(fileId);
  if (!file) return;
  if (!newPermissions) {
    console.log("[Permissions] No permissions provided.");
    return;
  }
  if (newPermissions && validPermissions(newPermissions) && newPermissions.length > 0) {
    file.permissions.set(userId, newPermissions); // Changed to set for Map
    syncSharedFile(fileId, userId);
  }
  // format problem let the server know
  else console.log(`[Permissions] Invalid permissions format: ${newPermissions}.`);
}

// Removes permissions for a user on a file
function deletePermissions(fileId, userId) {
  const file = getFileService().getNodeById(fileId);
  if (!file) return;
  if (!(file.permissions.has(userId))) console.log(`No permissions found for user on file ${fileId}.`);
  else file.permissions.delete(userId);

  if (file.favoritedBy && file.favoritedBy.has(userId)) {
    file.favoritedBy.delete(userId);
  }

  syncRemoveFile(fileId, userId);
}

// Validates that permissions is an array of two booleans.
// Valid permissions format: List of strings.
function validPermissions(permissions) {
  return permissions.every((perm) => typeof perm === 'string') && permissions.length > 0;
}

// Checks if a user has the required permission on a file, considering inheritance
function checkPermissions(fileId, userId, requiredPermission) {
  let file = getFileService().getNodeById(fileId);
  while (file) {
    if (file.ownerId === userId) return true;
    const userPermissions = file.permissions.get(userId);
    if (userPermissions && userPermissions.includes(requiredPermission)) return true;
    file = getFileService().getNodeById(file.parentId);
  }
  return false;
}

module.exports = {
  getPermissions,
  setPermissions,
  deletePermissions,
  validPermissions,
  syncSharedFile,
  syncRemoveFile,
  checkPermissions,
  hasPermissions
};