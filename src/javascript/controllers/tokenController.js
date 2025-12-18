const userService = require('../services/userServices');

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
    return res.status(404).json({ error: 'Invalid credentials' });
  }

  // Success
  res.status(200).json({ userId: user.id });
}

module.exports = {
  checkUser
};
