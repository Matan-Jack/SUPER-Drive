const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  createFile,
  getFiles,
  getInfo,
  editFile,
  deleteFile,
  getPermissions,
  setPermissions,
  updatePermissions,
  deletePermissions
} = require('../controllers/filesController');
//if a post command with the relative path / arrives, call create file
router.post('/', createFile);
//if a get command with the relative path / arrives, call get files
router.get('/', getFiles);
//if a get command with the relative path /:id arrives, call get info
router.get('/:id', getInfo);
//if a patch command with the relative path /:id arrives, call edit file
router.patch('/:id', editFile);
//if a delete command with the relative path /:id arrives, call delete file
router.delete('/:id', deleteFile);
//if a get command with the relative path /:id/permissions arrives, call get permissions
router.get('/:id/permissions', getPermissions);
//if a post command with the relative path /:id/permissions arrives, call set permissions
router.post('/:id/permissions', setPermissions);
//if a patch command with the relative path /:id/permissions/:pId arrives, call update permissions
router.patch('/:id/permissions/:pId', updatePermissions);
// //if a delete command with the relative path /:id/permissions/:pId arrives, call delete permissions
router.delete('/:id/permissions/:pId', deletePermissions);
// export the router as router 
module.exports = router;
