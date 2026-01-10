const express = require('express');
//create router for users, meaning if the url starts with api/user get here
const router = express.Router();
// import the imlementation of the requested functions from the controller unit 
const {
  searchContent
} = require('../controllers/searchController');
const auth = require('../middleware/authorization');
router.use(auth);

// Custom middleware to handle auth with redirect support for browsers
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'your_default_secret';

  if (!token) {
    if (req.accepts('html')) return res.redirect('/login');
    return res.status(401).json({ error: "Unauthorized" });
  }

  jwt.verify(token, secret, (err, user) => {
    if (err) {
      if (req.accepts('html')) return res.redirect('/login');
      return res.status(403).json({ error: "Forbidden" });
    }
    req.user = user;
    next();
  });
};

router.use(authMiddleware);

//if a get command with the relative path /:query arrives, call get user
router.get('/:query', searchContent);
// export the router as router 
module.exports = router;