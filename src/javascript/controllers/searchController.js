const { sendCommandAndReceiveRaw } = require('../services/communicationModule');

/**
 * GET /api/search/:query
 */
async function searchContent(req, res, next) {
  const { query } = req.params;

  // Validation
  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    // Build command for C++ server
    const command = `SEARCH ${query}`;

    // Send to C++ server (Exercise 2)
    const rawResponse = await sendCommandAndReceiveRaw(command);

    /**
     * rawResponse example:
     * "200 Ok\n\nfile1.txt file2.txt"
     */

    // Handle 404
    if (rawResponse.startsWith('404')) {
      return res.status(200).json([]); // empty result set is OK
    }

    // Handle server error
    if (rawResponse.startsWith('500')) {
      return res.status(500).json({ error: 'File server error' });
    }

    // Parse successful response
    const [, body] = rawResponse.split('\n\n');

    const results = body
      ? body.split(' ').filter(Boolean)
      : [];

    // Return JSON array
    res.status(200).json(results);

  } catch (err) {
    // TCP / unexpected error
    next(err);
  }
}

module.exports = {
  searchContent
};
