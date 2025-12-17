const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  createUser,
  getUser
} = require('../controllers/userController');
//if a post command with the relative path / arrives, call create user
router.post('/', createUser);
//if a get command with the relative path /:id arrives, call get user
router.get('/:id', getUser);
// export the router as router 
module.exports = router;
