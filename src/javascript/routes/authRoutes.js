// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authorization = require("../middleware/authorization");

router.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts(['json', 'html']) === 'html' && !req.get('Authorization')) {
    return res.redirect('http://localhost:8081/login');
  }
  next();
});

router.get("/check", authorization, (req, res) => {
  res.status(200).json({
    isAuthenticated: true,
    user: req.user
  });
});

module.exports = router;
