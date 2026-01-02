// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authorization = require("../middleware/authorization");

router.get("/check", authorization, (req, res) => {
  res.status(200).json({
    isAuthenticated: true,
    user: req.user
  });
});

module.exports = router;
