// controllers/userController.js
const userService = require('../services/userServices');

/**
 * POST /api/users
 */
function createUser(req, res) {
  const { username, password, name, image } = req.body;

  if (!username || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  if (typeof username !== 'string' || typeof password !== 'string' || typeof name !== 'string') {
    return res.status(400).json({ error: 'Invalid data type' });
  }
  
  if (userService.findByCredentials(username, password)) {
    return res.status(409).json({ error: 'Username already exists' });
  }

  const user = userService.createUser({ username, password, name, image });

  res
    .status(201)
    .location(`/api/users/${user.id}`)
    .send();
}

/**
 * GET /api/users/:id
 */
function getUser(req, res) {
  const user = userService.getUserById(req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(200).json(user);
}

module.exports = {
  createUser,
  getUser
};
