const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  checkUser
} = require('../controllers/tokenController');

router.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts(['json', 'html']) === 'html') {
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

//if a post command with the relative path / arrives, call checkUser
router.post('/', checkUser);

// export the router as router 
module.exports = router;