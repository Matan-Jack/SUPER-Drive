const { searchPattern, parseFileToJson } = require('../services/fileServices'); // Add this line
const { checkPermissions } = require('../services/permissionsServices');

/**
 * GET /api/search/:query
 */
async function searchContent(req, res, next) {
  const { query } = req.params;

  const userId = req.user ? req.user.userId : null;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  // Validation
  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    // Use the searchPattern service to get a list of file objects
    const results = await searchPattern(query);

    // Filter results to include only files the user has permission to read
    const allowedResults = results.filter(file => checkPermissions(file.id, userId, 'read'));

    res.status(200).json(allowedResults.map(file => parseFileToJson(file)));

  } catch (err) {
    // Handle any errors that occurred in the service layer (e.g., file server issues)
    console.error(`Error in searchContent controller: ${err.message}`);
    next(err); // Pass the error to the next middleware (error handler)
  }
}

module.exports = {
  searchContent
};
