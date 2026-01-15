const { searchPattern, parseFileToJson } = require('../services/fileServices');
const permissionsServices = require('../services/permissionsServices');
const userServices = require('../services/userServices');

/**
 * GET /api/search/:query
 */
async function searchContent(req, res, next) {
  const { query } = req.params;
  const userId = req.user ? req.user.userId : null;

  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  if (!query) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  try {
    const [results, user, sharedList] = await Promise.all([
        searchPattern(query),
        userServices.getFullUser(userId),
        userServices.getShared(userId) // Fetch shared list once
    ]);

    if (!user) {
        return res.status(401).json({ error: "Unauthorized, user not found."});
    }

    // Asynchronously filter and enrich the results in a single loop.
    const enrichedResults = await results.reduce(async (accPromise, file) => {
        const acc = await accPromise;

        // Check if user has read permission and if the file is not in their personal trash.
        const hasPermission = await permissionsServices.checkPermissions(file.id, userId, 'read');
        const inUserTrash = user.trashed.some(trashId => trashId.equals(file._id));

        if (hasPermission && !inUserTrash) {
            const dto = parseFileToJson(file);
            dto.canWrite = await permissionsServices.checkPermissions(file.id, userId, 'write');
            dto.isExplicitlyShared = sharedList.some(sharedId => sharedId.equals(file._id));
            acc.push(dto);
        }
        return acc;
    }, Promise.resolve([]));

    res.status(200).json(enrichedResults);

  } catch (err) {
    console.error(`Error in searchContent controller: ${err.message}`);
    next(err);
  }
}

module.exports = {
  searchContent
};
