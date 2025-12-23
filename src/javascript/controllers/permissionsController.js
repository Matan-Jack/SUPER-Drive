const {
    getPermissions,
    getOwnerID,
    setPermissions,
    updatePermissions,
    removePermissions,
    validPermissions
} = require('../services/permissionsServices');
const { userExists } = require('../services/userServices');
const { nodeExists } = require('../services/fileServices');

/**
 * Handles GET /api/files/:id/permissions
 * Retrieves the permissions for a given file ID.
 */
function getPermissionsHandler(req, res) {
    const uId = req.headers['x-user-id'];
    if (uId) res.setHeader('x-user-id', uId);

    const { id } = req.params;
    const permissions = getPermissions(id);
    if (!permissions) {
        return res.status(404).json({ error: 'File not found' });
    }
    const ownerId = getOwnerID(id);

    // Convert the Map to an object for JSON serialization
    const permissionsObject = Object.fromEntries(permissions);

    res.status(200).json({ id, ownerId, permissions: permissionsObject });
}

/*
 * Handles POST /api/files/:id/permissions
 * Creates a new permission entry for a user on a file.
 */
function setPermissionsHandler(req, res) {
    const uId = req.headers['x-user-id'];
    if (uId) res.setHeader('x-user-id', uId);
    // Validate existence
    const { id } = req.params;
    if (!nodeExists(id)) {
        return res.status(404).json({ error: 'File not found' });
    }
    const { pId, permissions } = req.body;
    // Check that pId and permissions are provided
    if (!pId || !permissions) {
        return res.status(400).json({ error: 'pId and permissions are required' });
    }
    // Validate permissions format
    if (!validPermissions(permissions)) {
        return res.status(400).json({ error: 'Invalid permissions format. Expected [Read: boolean, Write: boolean].' });
    }
    // Check that the user specified by pId exists
    if (!userExists(pId)) {
        return res.status(404).json({ error: 'User specified by pId not found' });
    }

    const result = setPermissions(id, pId, permissions);
    if (!result) {
        // This can fail if the permission already exists.
        return res.status(409).json({ error: 'Permission for this user already exists. Use PATCH to update.' });
    }

    res.status(201).json({ message: 'Permissions created successfully' });
}

/*
 * Handles PATCH /api/files/:id/permissions/:pId
 * Updates the permissions for a given user on a file.
 */
function updatePermissionsHandler(req, res) {
    const uId = req.headers['x-user-id'];
    if (uId) res.setHeader('x-user-id', uId);

    const { id, pId } = req.params;
    if (!nodeExists(id)) {
        return res.status(404).json({ error: 'File not found' });
    }
    if (!userExists(pId)) {
        return res.status(404).json({ error: 'User specified by pId not found' });
    }

    const { permissions } = req.body;
    // Check that permissions are provided
    if (!permissions) {
        return res.status(400).json({ error: 'Permissions to update are required' });
    }
    // Validate permissions format
    if (!validPermissions(permissions)) {
        return res.status(400).json({ error: 'Invalid permissions format. Expected [Read: boolean, Write: boolean].' });
    }
    const result = updatePermissions(id, pId, permissions);
    if (!result) {
        // This can fail if the permission entry does not exist for the user.
        return res.status(404).json({ error: 'Permission entry not found for this user. Use POST to create.' });
    }

    res.status(200).json({ message: 'Permissions updated successfully' });
}

/**
 * Handles DELETE /api/files/:id/permissions/:pId
 * Deletes the permissions for a given user on a file.
 */
function deletePermissionsHandler(req, res) {
    const uId = req.headers['x-user-id'];
    if (uId) res.setHeader('x-user-id', uId);

    const { id, pId } = req.params;
    if (!nodeExists(id)) {
        return res.status(404).json({ error: 'File not found' });
    }

    const result = removePermissions(id, pId);
    if (!result) {
        return res.status(404).json({ error: 'Permission entry not found for this user.' });
    }

    res.status(204).send();
}

module.exports = {
    getPermissionsHandler,
    setPermissionsHandler,
    updatePermissionsHandler,
    deletePermissionsHandler,
};