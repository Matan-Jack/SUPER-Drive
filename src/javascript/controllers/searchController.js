const { searchPattern, parseFileToJson } = require('../services/fileServices'); // Add this line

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
    // Use the searchPattern service to get a list of file objects
    const results = await searchPattern(query);

    // The searchPattern service handles internal errors and returns an empty array if no matches or 404.
    // It returns an array of file objects.
    res.status(200).json(results.map(file => parseFileToJson(file)));

  } catch (err) {
    // Handle any errors that occurred in the service layer (e.g., file server issues)
    console.error(`Error in searchContent controller: ${err.message}`);
    next(err); // Pass the error to the next middleware (error handler)
  }
}

module.exports = {
  searchContent
};
