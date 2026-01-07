// controllers/userController.js
const jwt = require('jsonwebtoken');
const userServices = require('../services/userServices');
const { validateAndParseImageDataUrl, usernameRe, passwordRe } = require('../services/validationService');

const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret';

async function register(req, res) {
  const { username, password, name, image: imageDataUrl } = req.body;

  // --- 1. Field Presence & Format Validation ---
  if (!username || !password || !name || !imageDataUrl) {
    return res.status(400).json({ error: 'Username, password, name, and image are all required' });
  }
  if (username.length < 3 || username.length > 20 || !usernameRe.test(username)) {
    return res.status(400).json({ error: 'Invalid username: must be 3-20 chars, start with a letter, and contain only letters, digits, or _.' });
  }
  if (password.length < 8 || password.length > 64 || !passwordRe.test(password)) {
    return res.status(400).json({ error: 'Invalid password: must be 8-64 chars and include an uppercase, lowercase, and digit, with no spaces.' });
  }

  // --- 2. Centralized Image Validation ---
  let imageDetails;
  try {
    imageDetails = validateAndParseImageDataUrl(imageDataUrl);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  // --- 3. Uniqueness Validation ---
  if (userServices.findByUsername(username)) {
    return res.status(409).json({ error: 'Username already exists' });
  }

  // --- 4. Orchestration: Single Service Call ---
  try {
    const newUser = await userServices.createUser({
      username,
      password,
      name,
      avatar: {
        mimeType: imageDetails.mimeType,
        content: imageDetails.content
      }
    });
    
    const { password: _, ...safeUser } = newUser;
    res.status(201).json(safeUser);

  } catch (error) {
    console.error(`[LOG] Registration failed for ${username}: ${error.message}`);
    res.status(500).json({ error: 'Registration failed due to a server error.', message: error.message });
  }
}

function getUser(req, res) {
  const user = userServices.getUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.status(200).json(user);
}

function getUserByUsername(req, res) {
    const { username } = req.params;
    if (!username) {
        return res.status(400).json({ error: 'Username parameter is required' });
    }
    const user = userServices.findByUsername(username);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    res.status(200).json({ id: user.id, name: user.name });
}

async function getUserImage(req, res) {
    try {
        const avatar = await userServices.getUserAvatar(req.params.id);
        if (!avatar) {
            console.log(`[LOG] getUserImage: Avatar for user ID ${req.params.id} not found.`);
            return res.status(404).json({ error: 'Avatar not found' });
        }
        console.log(`[LOG] getUserImage: Serving avatar for user ID ${req.params.id}`);

        const imageBuffer = Buffer.from(avatar.content, 'base64');
        res.send(imageBuffer);

    } catch (error) {
        console.error(`[LOG] getUserImage: Error serving image for user ${req.params.id}: ${error.message}`);
        res.status(500).json({ error: 'Failed to retrieve image', message: error.message });
    }
}


module.exports = {
  register,
  getUser,
  getUserByUsername,
  getUserImage,
};