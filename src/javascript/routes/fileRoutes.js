const express = require('express');
const router = express.Router({ mergeParams: true });

// import the imlementation of the requested functions from the controller unit 
const {
  createNode, // Renamed from postFile
  getFiles,
  getNode,    // Renamed from getFile
  updateNode, // Renamed from patchFile, now includes flags
  deleteNode,
} = require('../controllers/fileController');
const auth = require('../middleware/authorization');

router.use((req, res, next) => {
  if (req.accepts(['json', 'html']) === 'html' && !req.get('Authorization')) {
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

router.use(auth);

//if a post command with the relative path / arrives, call createNode
router.post('/', createNode);

//if a get command with the relative path / arrives, call getFiles
router.get('/', getFiles);

//if a get command with the relative path /:id arrives, call getNode
router.get('/:id', getNode);

//if a patch command with the relative path /:id arrives, call updateNode
router.patch('/:id', updateNode);

//if a delete command with the relative path /:id arrives, call deleteNode
router.delete('/:id', deleteNode);

// --- Permissions routes (for Phase 2) ---
// The user explicitly stated not to remove this file for Phase 1.
// Its implementation (permissionsRoutes.js) will be handled in Phase 2.
// For now, it remains mounted but will not be changed.
const permissionRoutes = require('./permissionsRoutes');
router.use('/:id/permissions', permissionRoutes);

// export the router as router 
module.exports = router;