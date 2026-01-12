const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  checkUser
} = require('../controllers/tokenController');


//if a post command with the relative path / arrives, call checkUser
router.post('/', checkUser);

// export the router as router 
module.exports = router;