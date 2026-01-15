const jwt = require('jsonwebtoken');
const userService = require('../services/userServices');

async function authorization(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Await the asynchronous service call to get the user
    const user = await userService.getUserById(decoded.userId);
    if (!user) {
      // If user not found (e.g., deleted), the token is technically invalid for current state
      return res.status(401).json({ error: 'Invalid token: User not found' });
    }

    req.user = decoded; // { userId: ... }
    next();
  } catch (err) {
    // Handle JWT verification errors and any errors from userService.getUserById
    return res.status(401).json({ error: 'Invalid or expired token', details: err.message });
  }
}

module.exports = authorization;
