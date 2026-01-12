// routes/userRoutes.js
const express = require('express');
const { register, getUser, getUserByUsername, getUserImage } = require('../controllers/userController');
const auth = require('../middleware/authorization');

const router = express.Router();

router.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts(['json', 'html']) === 'html' && !req.get('Authorization')) {
    if (req.path === '/' || req.path === '') {
      return res.redirect('http://localhost:8081/register');
    }
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

// Public routes
router.post('/', register);


// Protected routes (require authentication)
// Note: Adding authenticateToken to all user data retrieval routes for security.
router.get('/:id', auth, getUser);
router.get('/username/:username', auth, getUserByUsername);
router.get('/:id/image', getUserImage); // Image can be public depending on requirements, leaving it open for now.

module.exports = router;