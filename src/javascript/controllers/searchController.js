const { searchPattern, parseFileToJson } = require('../services/fileServices'); // Add this line
const { checkPermissions } = require('../services/permissionsServices');
const userServices = require('../services/userServices');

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

    // The searchPattern service handles internal errors and returns an empty array if no matches or 404.
    // It returns an array of file objects.
    
    const user = userServices.getFullUser(userId);

    // Filter results to include only files the user has permission to read
    // AND exclude files the user has moved to their personal trash
    const allowedResults = results.filter(file => {
        const hasPermission = checkPermissions(file.id, userId, 'read');
        const inTrash = user && user.trashed.has(file.id);
        return hasPermission && !inTrash && !file.trashed;
    });
    res.status(200).json(allowedResults.map(file => {
      const json = parseFileToJson(file);
      json.canWrite = checkPermissions(file.id, userId, 'write');
      json.isExplicitlyShared = userServices.getShared(userId).has(file.id);
      return json;
    }));

  } catch (err) {
    // Handle any errors that occurred in the service layer (e.g., file server issues)
    console.error(`Error in searchContent controller: ${err.message}`);
    next(err); // Pass the error to the next middleware (error handler)
  }
}

module.exports = {
  searchContent
};
