const permissionsServices = require('../services/permissionsServices');
const userServices = require('../services/userServices');
const fileServices = require('../services/fileServices');

const validPermissionsTypes = ['read', 'write']; // Only for controller level. 

/**
 * Handles GET /api/files/:id/permissions
 * Retrieves the permissions for a given file ID.
 */
function getPermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const permissions = permissionsServices.getPermissions(id);
    if (!permissions) {
        return res.status(404).json({ error: 'File not found' });
    }

    // Convert the Map to an object for JSON serialization
    const permissionsObject = Object.fromEntries(permissions);

    res.status(200).json({ id, permissions: permissionsObject });
}

/*
 * Handles POST /api/files/:id/permissions
 * Creates a new permission entry for a user on a file.
 */
function setPermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    // Validate existence
    const { id } = req.params;
    const file = fileServices.getNodeById(id);
    if (!file) {
        return res.status(404).json({ error: 'File not found' });
    }
    if (!permissionsServices.checkPermissions(id, userId, 'write')) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to share this file.' });
    }
    const { pId, permissions } = req.body;
    // Check that pId and permissions are provided
    if (!pId || !permissions) {
        return res.status(400).json({ error: 'pId and permissions are required' });
    }
    if (pId === userId) {
        return res.status(400).json({ error: 'Cannot share file with yourself.' });
    }
    // Check that the user specified by pId exists
    if (userServices.getUserById(pId) === null) {
        return res.status(404).json({ error: 'User specified by pId not found' });
    }
    // Validate permissions format
    if (!permissionsServices.validPermissions(permissions) || 
        !permissions.every(perm => validPermissionsTypes.includes(perm))
        || permissions.length > validPermissionsTypes.length) {
        return res.status(400).json({ error: 'Invalid permissions format. Expected ["read"?, "write"?].' });
    }

    if (permissionsServices.hasPermissions(id, pId)) {
        return res.status(400).json({ error: 'Permission for this user already exists. Use PATCH to update.' });
    }

    permissionsServices.setPermissions(id, pId, permissions);
    res.status(201).json({ message: 'Permissions created successfully' });
}

/*
 * Handles PATCH /api/files/:id/permissions/:pId
 * Updates the permissions for a given user on a file.
 */
function updatePermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id, pId } = req.params;
    const file = fileServices.getNodeById(id);
    if (!file) {
        return res.status(404).json({ error: 'File not found' });
    }
    if (!permissionsServices.checkPermissions(id, userId, 'write')) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to update permissions.' });
    }

    const { permissions } = req.body;
    // Check that permissions are provided
    if (!permissions) {
        return res.status(400).json({ error: 'Permissions to update are required' });
    }
    // Validate permissions format
    if (!permissionsServices.validPermissions(permissions) ||
        !permissions.every(perm => validPermissionsTypes.includes(perm)) || 
        permissions.length > validPermissionsTypes.length) {
        return res.status(400).json({ error: 'Invalid permissions format. Expected ["read"?, "write"?].' });
    }
    if (!permissionsServices.hasPermissions(id, pId)) {
        // This can fail if the permission entry does not exist for the user.
        return res.status(404).json({ error: 'Permission entry not found for this user. Use POST to create.' });
    }
    permissionsServices.setPermissions(id, pId, permissions);
    res.status(200).json({ message: 'Permissions updated successfully' });
}

/**
 * Handles DELETE /api/files/:id/permissions/:pId
 * Deletes the permissions for a given user on a file.
 */
function deletePermissionsHandler(req, res) {
     const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id, pId } = req.params;
    const file = fileServices.getNodeById(id);
    if (!file) {
        return res.status(404).json({ error: 'File not found' });
    }
    if (!permissionsServices.checkPermissions(id, userId, 'write')) {
        return res.status(403).json({ error: 'Forbidden: You do not have permission to remove users.' });
    }
    if (!userServices.getUserById(pId)) {
        return res.status(404).json({ error: 'User specified by pId not found' });
    }
    if (!permissionsServices.hasPermissions(id, pId)) {
        return res.status(404).json({ error: 'Permission entry not found for this user.' });
    }

    permissionsServices.deletePermissions(id, pId); // Remove permissions, using empty array to debug null cases
    res.status(204).send();
}

module.exports = {
    getPermissionsHandler,
    setPermissionsHandler,
    updatePermissionsHandler,
    deletePermissionsHandler,
};