const permissionsServices = require('../services/permissionsServices');
const userServices = require('../services/userServices');
const fileServices = require('../services/fileServices');

const validPermissionsTypes = ['read', 'write']; // Only for controller level. 

/**
 * Handles GET /api/files/:id/permissions
 * Retrieves the permissions for a given file ID.
 */
async function getPermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });
    
    try {
        const { id } = req.params;
        const permissions = await permissionsServices.getPermissions(id);
        if (!permissions) {
            // This can mean either the file doesn't exist or has no permissions.
            // Let's check if the file exists for a better error message.
            if (!await fileServices.nodeExists(id)) {
                return res.status(404).json({ error: 'File not found' });
            }
            // File exists but has no permissions map; return empty object.
            return res.status(200).json({ id, permissions: {} });
        }

        // Convert the Map to an object for JSON serialization
        const permissionsObject = Object.fromEntries(permissions);

        res.status(200).json({ id, permissions: permissionsObject });
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve permissions', message: error.message });
    }
}

/**
 * Handles POST /api/files/:id/permissions
 * Creates a new permission entry for a user on a file.
 */
async function setPermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    try {
        const { id } = req.params;
        const { pId, permissions } = req.body;

        if (!await fileServices.nodeExists(id)) {
            return res.status(404).json({ error: 'File not found' });
        }
        if (!await permissionsServices.checkPermissions(id, userId, 'write')) {
            return res.status(403).json({ error: 'Forbidden: You do not have permission to share this file.' });
        }
        if (!pId || !permissions) {
            return res.status(400).json({ error: 'pId and permissions are required' });
        }
        if (pId === userId) {
            return res.status(400).json({ error: 'Cannot share file with yourself.' });
        }
        if (!await userServices.getUserById(pId)) {
            return res.status(404).json({ error: 'User specified by pId not found' });
        }
        if (!permissionsServices.validPermissions(permissions) || 
            !permissions.every(perm => validPermissionsTypes.includes(perm)) ||
             permissions.length > validPermissionsTypes.length) {
            return res.status(400).json({ error: 'Invalid permissions format. Expected ["read"?, "write"?].' });
        }
        if (await permissionsServices.hasPermissions(id, pId)) {
            return res.status(400).json({ error: 'Permission for this user already exists. Use PATCH to update.' });
        }

        await permissionsServices.setPermissions(id, pId, permissions);
        res.status(201).json({ message: 'Permissions created successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to set permissions', message: error.message });
    }
}

/**
 * Handles PATCH /api/files/:id/permissions/:pId
 * Updates the permissions for a given user on a file.
 */
async function updatePermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    try {
        const { id, pId } = req.params;
        const { permissions } = req.body;

        if (!await fileServices.nodeExists(id)) {
            return res.status(404).json({ error: 'File not found' });
        }
        if (!await permissionsServices.checkPermissions(id, userId, 'write')) {
            return res.status(403).json({ error: 'Forbidden: You do not have permission to update permissions.' });
        }
        if (!permissions) {
            return res.status(400).json({ error: 'Permissions to update are required' });
        }
        if (!permissionsServices.validPermissions(permissions) ||
            !permissions.every(perm => validPermissionsTypes.includes(perm)) || 
            permissions.length > validPermissionsTypes.length) {
            return res.status(400).json({ error: 'Invalid permissions format. Expected ["read"?, "write"?].' });
        }
        if (!await permissionsServices.hasPermissions(id, pId)) {
            return res.status(404).json({ error: 'Permission entry not found for this user. Use POST to create.' });
        }

        await permissionsServices.setPermissions(id, pId, permissions);
        res.status(200).json({ message: 'Permissions updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update permissions', message: error.message });
    }
}

/**
 * Handles DELETE /api/files/:id/permissions/:pId
 * Deletes the permissions for a given user on a file.
 */
async function deletePermissionsHandler(req, res) {
    const userId = req.user.userId;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    try {
        const { id, pId } = req.params;

        if (!await fileServices.nodeExists(id)) {
            return res.status(404).json({ error: 'File not found' });
        }
        if (!await permissionsServices.checkPermissions(id, userId, 'write')) {
            return res.status(403).json({ error: 'Forbidden: You do not have permission to remove users.' });
        }
        if (!await userServices.getUserById(pId)) {
            return res.status(404).json({ error: 'User specified by pId not found' });
        }
        if (!await permissionsServices.hasPermissions(id, pId)) {
            return res.status(404).json({ error: 'Permission entry not found for this user.' });
        }

        await permissionsServices.deletePermissions(id, pId);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete permissions', message: error.message });
    }
}

module.exports = {
    getPermissionsHandler,
    setPermissionsHandler,
    updatePermissionsHandler,
    deletePermissionsHandler,
};