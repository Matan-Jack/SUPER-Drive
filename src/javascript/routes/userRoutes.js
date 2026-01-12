// routes/userRoutes.js
const express = require('express');
const { register, getUser, getUserByUsername, getUserImage } = require('../controllers/userController');
const auth = require('../middleware/authorization');

const router = express.Router();

// Public routes
router.post('/', register);


// Protected routes (require authentication)
// Note: Adding authenticateToken to all user data retrieval routes for security.
router.get('/:id', auth, getUser);
router.get('/username/:username', auth, getUserByUsername);
router.get('/:id/image', getUserImage); // Image can be public depending on requirements, leaving it open for now.

module.exports = router;