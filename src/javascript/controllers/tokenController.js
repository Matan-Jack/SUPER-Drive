const userService = require('../services/userServices');
const jwt = require('jsonwebtoken');

/**
 * POST /api/tokens
 */
function checkUser(req, res) {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing username or password' });
  }

  // Find user by credentials
  const user = userService.findByCredentials(username, password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Success
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.status(200).json({ token });
}

module.exports = {
  checkUser
};
