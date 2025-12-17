const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  createUser,
  getUser
} = require('../controllers/searchController');
//if a get command with the relative path /:query arrives, call get user
router.get('/:query', getUser);
// export the router as router 
module.exports = router;