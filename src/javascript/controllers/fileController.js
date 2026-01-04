const jwt = require('jsonwebtoken');
const { createFile,
        createDir,
        getChildren, 
        getFileById, 
        getFileContent, 
        deleteNode, 
        patchContent,
      } = require('../services/fileServices');

const VALID_FLAGS = new Set(["star", "trash"]); 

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

    // Handle file based on type
    const handler = typeHandlers[type];
    if (!handler) return res.status(400).json({ error: "Invalid node type" });

    const node = await handler({ ...req.body, ownerId });

    if (parent) parent.addChild(node.id);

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
    const topLevelFiles = getChildren(); // Empty call refer to root
    const result = topLevelFiles.map(node => ({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      ownerID: node.ownerID,
      type: node.type,
      flags: node.flags || [],
      lastAccessedAt: node.lastAccessedAt || 0,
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
        flags: node.flags || [],
        lastAccessedAt: node.lastAccessedAt || 0,
        content
      });
    } else {
      // Directory node - include its children
      const children = getChildren(id);
      const childrenIds = children.map(child => child.id);
      node.lastAccessedAt = Date.now();
      return res.status(200).json({
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        ownerID: node.ownerID,
        type: node.type,
        flags: node.flags || [],
        lastAccessedAt: node.lastAccessedAt || 0,
        children: childrenIds,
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
  const { name, parentId, content, addFlags, removeFlags } = req.body;


  // Fetch node metadata from JS filesystem
  const node = getFileById(id);
  if (!node) {
    // Node does not exist
    return res.status(404).json({ error: "Node not found" });
  }

  try {
    /* ---------- PATCH NAME ---------- */
    if (name !== undefined) {
      // Validate name
      if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "Invalid name" });
      }

      // Update metadata only (JS server)
      node.name = name;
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
      if (oldParent) {
        oldParent.removeChild(id);
      }

      // Attach to new parent
      newParent.addChild(id);
      node.parentId = parentId;
    }

        /* ---------- PATCH CONTENT (FILES AND IMAGES) ---------- */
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
    }

      /* ---------- PATCH FLAGS ---------- */
    if (addFlags !== undefined || removeFlags !== undefined) {
      if (addFlags !== undefined && !Array.isArray(addFlags)) {
        return res.status(400).json({ error: "addFlags must be an array" });
      }
      if (removeFlags !== undefined && !Array.isArray(removeFlags)) {
        return res.status(400).json({ error: "removeFlags must be an array" });
      }

      if (!Array.isArray(node.flags)) node.flags = [];
      const set = new Set(node.flags);

      if (Array.isArray(addFlags)) {
        for (const f of addFlags) {
          if (typeof f !== "string" || !VALID_FLAGS.has(f)) {
            return res.status(400).json({ error: `Invalid flag: ${f}` });
          }
          set.add(f);
        }
      }

      if (Array.isArray(removeFlags)) {
        for (const f of removeFlags) {
          if (typeof f !== "string" || !VALID_FLAGS.has(f)) {
            return res.status(400).json({ error: `Invalid flag: ${f}` });
          }
          set.delete(f);
        }
      }

      node.flags = [...set];
    }

    const isTrashOperation =
      (Array.isArray(addFlags) && addFlags.includes("trash")) ||
      (Array.isArray(removeFlags) && removeFlags.includes("trash"));

    if (!isTrashOperation) {
      node.lastAccessedAt = Date.now();
    }
    
    // Successful patch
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
  const ownerId = req.user.userId;
  if (!ownerId) return res.status(401).json({ error: "Unauthorized" });
  const { id } = req.params;
  if (!getFileById(id)) {
    return res.status(404).json({ "error" : "File Or Directory Not Found"});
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
  deleteFile
};
