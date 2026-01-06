const jwt = require('jsonwebtoken');
const userService = require('../services/userServices');
const { createFile,
        createDir,
        getChildren, 
        getFileById, 
        getFileContent, 
        deleteNode, 
        patchContent,
        addFlag,
        removeFlag,
        hasFlag,
        collectSubtreeNodes,
        peekNodeById,
      } = require('../services/fileServices');

// Strategy Map for Node Creation
const typeHandlers = {
  file: async (data) => {
    if (!data.content || typeof data.content !== "string") {
      throw { status: 400, message: "File must have text content" };
    }
    return await createFile(data);
  },

  image: async (data) => {
    if (!data.content || typeof data.content !== "string") {
      throw { status: 400, message: "Image must have data content" };
    }

    // Validation: Check if content is a valid Base64 string
    const base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
    const isValidBase64 = base64Regex.test(data.content);

    if (!isValidBase64) {
      throw { status: 400, message: "Invalid Base64 encoding for image data" };
    }

    if (!data.mimeType) {
      throw { status: 400, message: "Image must have a mimeType (e.g., image/png)" };
    }

    return await createFile(data);
  },

  dir: async (data) => {
    return await createDir(data);
  }
};

/**
 * Returns true if the user can access this node.
 * Access is granted if:
 *  - user is the owner, OR
 *  - user has a direct permission entry on this node, OR
 *  - user has permission on any ancestor directory (folder-sharing inheritance).
 *
 * Note: This is "allow-only" logic (no explicit deny).
 */
function canSee(node, userId) {
  if (!node || !userId) return false;

  // Owner always has access
  if ( !node.ownerID || node.ownerID === userId) return true;

  // Walk up the parent chain: if any node grants permissions - allow
  const visited = new Set();
  let cur = node;

  while (cur && !visited.has(cur.id) && cur.id !== 'root') {
    visited.add(cur.id);

    const p = cur.permissions?.get?.(userId);
    if (Array.isArray(p) && p.some(Boolean)) return true;

    // Move to parent
    cur = cur.parentId ? peekNodeById(cur.parentId) : null;
  }

  return false;
}
function canWrite(node, userId) {
  if (!node || !userId) return false;

  // owner can always write
  if (node.ownerID === userId) return true;

  const visited = new Set();
  let cur = node;

  while (cur && !visited.has(cur.id) && cur.id !== 'root') {
    visited.add(cur.id);

    const p = cur.permissions?.get?.(userId); // [read, write]
    if (Array.isArray(p) && p[1] === true) return true;

    cur = cur.parentId ? peekNodeById(cur.parentId) : null;
  }
  return false;
}


async function postFile(req, res) {
  try {
    const { name, parentId, type = 'file' } = req.body;
    const ownerId = req.user.userId;

    // Validate inputs
    if (!name?.trim()) return res.status(400).json({ error: "Invalid name" });

    let parent = parentId ? getFileById(parentId) : null;
    if (parentId && (!parent || parent.type !== "dir")) {
      return res.status(400).json({ error: "Invalid parent directory" });
    }

    if (parent) {
    // Must have write permission on the directory
    if (!canWrite(parent, ownerId)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    // only the directory owner may create children
    if (parent.ownerID !== ownerId) {
      return res.status(403).json({ error: "Only the folder owner can create items here" });
    }
    }

    // Handle file based on type
    const handler = typeHandlers[type];
    if (!handler) return res.status(400).json({ error: "Invalid node type" });

    const node = await handler({ ...req.body, ownerId });

    if (parent) parent.addChild(node.id);
    else {
      const userDir = getFileById(userService.getUserById(ownerId).homeDirId);
      userDir.addChild(node.id);
    }
    return res.status(201).location(`/api/files/${node.id}`).send();

  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error("Creation error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

/*
 * GET /api/files
 */
async function getFiles(req, res, next) {
  try {
    const userId = req.user.userId;
    const view = String(req.query.view || "home").toLowerCase();

    const u = userService.getUserById(userId);
    if (!u || !u.homeDirId) {
      return res.status(400).json({ error: "User home directory not initialized" });
    }
    //subtree of my home (NO global scan)
    const all = collectSubtreeNodes(u.homeDirId).filter(n => canSee(n, userId));

    // hide system folders (Star/Trash dirs) in home/recent/shared/starred/trash
    const visible = all.filter(n => !(n.type === "dir" && n.isSystem === true));

    // [NEW] Shared = from user.sharedWithMe (NO global scan)
    const sharedIds = userService.getSharedNodeIds(userId);
    const sharedAll = sharedIds.map(id => peekNodeById(id)).filter(Boolean);
    const sharedVisible = sharedAll.filter(n => canSee(n, userId));

    // [NEW] Union mine+shared for recent/starred/trash
    const union = [...new Map([...visible, ...sharedVisible].map(n => [n.id, n])).values()];

    const isTrashed = (n) => hasFlag(n, userId, "trash");
    const isStarred = (n) => hasFlag(n, userId, "star");

    let out = [];
    switch (view) {
      case "home":
        out = visible.filter(n => !isTrashed(n));
        break;

      case "recent":
        out = union
          .filter(n => !isTrashed(n))
          .slice()
          .sort((a, b) => (b.lastAccessedAt ?? 0) - (a.lastAccessedAt ?? 0));
        break;

      case "shared":
        out = sharedVisible.filter(n => !isTrashed(n));
        break;

      case "starred":
        out = union.filter(n => isStarred(n) && !isTrashed(n));
        break;

      case "trash":
        out = union.filter(n => isTrashed(n));
        break;

      default:
        return res.status(400).json({ error: "Invalid view" });
    }
    const result = out.map(node => ({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      ownerID: node.ownerID,
      type: node.type,
      mimeType: node.mimeType,
      lastAccessedAt: node.lastAccessedAt,
      children: node.type === 'dir' ? [...node.children] : undefined
}));

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error : "Internal Server Error"});
  }
}

/**
 * GET /api/files/:id
 */
async function getFile(req, res, next) {
  const ownerId = req.user.userId;
  if (!ownerId) return res.status(401).json({ error: "Unauthorized" });
  const { id } = req.params;
  try {
    const node = getFileById(id);
    if (!node) {
      return res.status(404).json({ error: "Node not found" });
    }
    // permissions check
    if (!canSee(node, ownerId)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (node.type === 'file' || node.type === 'image') {
      node.lastAccessedAt = Date.now();
      // Use your service function to get content
      const content = await getFileContent(id);
      return res.status(200).json({
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        ownerID: node.ownerID,
        type: node.type,
        mimeType: node.mimeType,
        content
      });
    } else {
      // Directory node - include its children
      const children = getChildren(id);
      node.lastAccessedAt = Date.now();
      return res.status(200).json({
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        ownerID: node.ownerID,
        type: node.type,
        children: children,
        });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

/**
 * PATCH /api/files/:id
 */
// PATCH /files/:id
async function patchFile(req, res) {
  const ownerId = req.user.userId;
  if (!ownerId) return res.status(401).json({ error: "Unauthorized" });
  // Extract route param
  const { id } = req.params;

  // Extract allowed patch fields
  const { name, parentId, content} = req.body;


  // Fetch node metadata from JS filesystem
  const node = getFileById(id);
  if (!node) {
    // Node does not exist
    return res.status(404).json({ error: "Node not found" });
  }
  if (!canSee(node, ownerId)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  try {
    let didSomething = false;
    /* ---------- PATCH NAME ---------- */
    if (name !== undefined && !canWrite(node, ownerId)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (name !== undefined) {
      // Validate name
      if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "Invalid name" });
      }

      // Update metadata only (JS server)
      node.name = name;
      didSomething = true;
    }

    /* ---------- PATCH PARENT ---------- */
    if (parentId !== undefined) {
      // Validate new parent
      const newParent = getFileById(parentId);
      if (!newParent || newParent.type !== "dir") {
        return res.status(400).json({ error: "Invalid parent directory" });
      }

      // Remove from old parent if exists
      const oldParent = getFileById(node.parentId);
      if (!canWrite(newParent, ownerId)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      if (oldParent && !canWrite(oldParent, ownerId)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      if (oldParent) {
        oldParent.removeChild(id);
      }

      // Attach to new parent
      newParent.addChild(id);
      node.parentId = parentId;
      didSomething = true;
    }

        /* ---------- PATCH CONTENT (FILES AND IMAGES) ---------- */
    if (content !== undefined && !canWrite(node, ownerId)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (content !== undefined) {
      // Allow both "file" and "image" types to have content
      if (node.type !== "file" && node.type !== "image") {
        return res.status(400).json({ error: "Node type have no content" });
      }

      // Validate that content is a non-empty string
      if (typeof content !== "string" || content.trim() === "") {
        return res.status(400).json({ error: "Content must be a non-empty string" });
      }

      // Specific validation if the node is an image
      if (node.type === "image") {
        const base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
        if (!base64Regex.test(content)) {
          return res.status(400).json({ error: "Invalid Base64 encoding for image data" });
        }
      }

      // Service handles the delete-and-repost cycle on the C++ server
      await patchContent(id, content);
      didSomething = true;
    }
    // edit counts as recent
    if (didSomething) node.lastAccessedAt = Date.now();
    
    // Successful patch
    return res.sendStatus(204);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

/**
 * PATCH /api/files/:id/flags
 * body: { add?: ["star","trash"], remove?: ["star","trash"] }
 */
async function patchFlags(req, res) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { id } = req.params;
  const node = peekNodeById(id);
  if (!node) return res.status(404).json({ error: "Node not found" });

  if (!canSee(node, userId)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { add = [], remove = [] } = req.body || {};
  if (!Array.isArray(add) || !Array.isArray(remove)) {
    return res.status(400).json({ error: "add/remove must be arrays" });
  }

  const allowed = new Set(["star", "trash"]);
  for (const f of [...add, ...remove]) {
    if (!allowed.has(f)) return res.status(400).json({ error: `Invalid flag: ${f}` });
  }

  try {
    for (const f of add) addFlag(id, userId, f);
    for (const f of remove) removeFlag(id, userId, f);

    return res.sendStatus(204);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

/**
 * DELETE /api/files/:id
 */
async function deleteFile(req, res, next) {
  const userId = req.user.userId;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });
  const { id } = req.params;
  const node = peekNodeById(id);
  if (!node) {
    return res.status(404).json({ "error" : "File Or Directory Not Found"});
  }
  // only owner can delete
  if (node.ownerID !== userId) {
    return res.status(403).json({ error: "Forbidden" });
  }
  try {
    await deleteNode(id);
    return res.sendStatus(204);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}

module.exports = {
  postFile,
  getFiles,
  getFile,
  patchFile,
  patchFlags,
  deleteFile
};
