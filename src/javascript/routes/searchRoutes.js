const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  searchContent
} = require('../controllers/searchController');
const auth = require('../middleware/authorization');
router.use((req, res, next) => {
  if (req.accepts(['json', 'html']) === 'html' && !req.get('Authorization')) {
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

router.use(auth);
//if a get command with the relative path /:query arrives, call get user
router.get('/:query', searchContent);
// export the router as router 
module.exports = router;