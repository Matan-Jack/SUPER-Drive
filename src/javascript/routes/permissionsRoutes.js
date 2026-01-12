const express = require('express');
const router = express.Router({ mergeParams: true });

const {
  getPermissionsHandler,
  setPermissionsHandler,
  updatePermissionsHandler,
  deletePermissionsHandler
} = require('../controllers/permissionsController');
const auth = require('../middleware/authorization');

router.use((req, res, next) => {
  if (req.accepts(['json', 'html']) === 'html' && !req.get('Authorization')) {
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

router.use(auth);
// GET /api/files/:id/permissions
router.get('/', getPermissionsHandler);

// POST /api/files/:id/permissions
router.post('/', setPermissionsHandler);

// PATCH /api/files/:id/permissions/:pId
router.patch('/:pId', updatePermissionsHandler);

// DELETE /api/files/:id/permissions/:pId
router.delete('/:pId', deletePermissionsHandler);

module.exports = router;
