const express = require('express');
const router = express.Router({ mergeParams: true });

const {
  getPermissions,
  setPermissions,
  updatePermissions,
  deletePermissions
} = require('../controllers/permissionsController');

// GET /api/files/:id/permissions
router.get('/', getPermissions);

// POST /api/files/:id/permissions
router.post('/', setPermissions);

// PATCH /api/files/:id/permissions/:pId
router.patch('/:pId', updatePermissions);

// DELETE /api/files/:id/permissions/:pId
router.delete('/:pId', deletePermissions);

module.exports = router;
