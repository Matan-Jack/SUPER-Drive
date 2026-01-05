const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const permissionRoutes = require('./permissionsRoutes');
const router = express.Router({ mergeParams: true });
// import the imlementation of the requested functions from the controller unit 
const {
  postFile,
  getFiles,
  getFile,
  patchFile,
  patchFlags,
  deleteFile,
} = require('../controllers/fileController');
const auth = require('../middleware/authorization');
router.use(auth);
//if a post command with the relative path / arrives, call create file
router.post('/', postFile);
//if a get command with the relative path / arrives, call get files
router.get('/', getFiles);
//if patch command with the relative path /:id/flags arrives, call patch flags
router.patch('/:id/flags', patchFlags);
//if a get command with the relative path /:id arrives, call get info
router.get('/:id', getFile);
//if a patch command with the relative path /:id arrives, call edit file
router.patch('/:id', patchFile);
//if a delete command with the relative path /:id arrives, call delete file
router.delete('/:id', deleteFile);
// use an internal mounting to the permissions route
router.use('/:id/permissions', permissionRoutes);
// export the router as router 
module.exports = router;
