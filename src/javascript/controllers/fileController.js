const { createFile,
        createDir,
        getChildren, 
        getFileById, 
        getFileContent, 
        deleteNode, 
        patchContent } = require('../services/fileServices');


// POST api/files
async function postFile(req, res) {
  try {
    const { name, parentId, type, content } = req.body;
    const ownerId = req.headers['x-user-id'];
    if (ownerId) res.setHeader('x-user-id', ownerId);
    // if no owner not allowed: if (!ownerId) return res.status(400).json({ error: "Missing user ID" });
    // Validate input
    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "Invalid file name" });
    }
    
    let parent = null;
    if (parentId) {
      // Check if parent exists and is a directory
      parent = getFileById(parentId);
      if (!parent) {
        return res.status(404).json({ error: "Parent directory not found" });
      }
      if (parent.type !== "dir") {
        return res.status(400).json({ error: "Parent ID is not a directory" });
      }
    }
    
    // Call service to create file
    let node = null;
    if (!type || type === 'file') {
      if (!content || typeof content !== "string" || content.trim() === "") {
        return res.status(400).json({ error: "File must have content" });
      }
      node = await createFile({ name, parentId, ownerId, content });
    }
    else if (type === 'dir') {
      node = await createDir({ name, parentId, ownerId });
    }
    else return res.status(400).json({ error: "Invalid node type" });
    if (parent){
      parent.addChild(node.id)
    }
    // Return success
    res
    .status(201)
    .location(`/api/files/${node.id}`)
    .send();

  } catch (err) {
    console.error("Error creating file:", err);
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
  const uId = req.headers['x-user-id'];
  if (uId) res.setHeader('x-user-id', uId);
  const { id } = req.params;
  try {
    const node = getFileById(id);
    if (!node) {
      return res.status(404).json({ error: "Node not found" });
    }

    if (node.type === 'file') {
      // Use your service function to get content
      const content = await getFileContent(id);

      return res.status(200).json({
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        ownerID: node.ownerID,
        type: node.type,
        content
      });
    } else {
      // Directory node - include its children
      const children = getChildren(id);
      const childrenIds = children.map(child => child.id);

      return res.status(200).json({
        id: node.id,
        name: node.name,
        parentId: node.parentId,
        ownerID: node.ownerID,
        type: node.type,
        children: childrenIds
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
  const uId = req.headers['x-user-id'];
  if (uId) res.setHeader('x-user-id', uId);
  // Extract route param
  const { id } = req.params;

  // Extract allowed patch fields
  const { name, parentId, content } = req.body;

  // Owner comes from header (auth already done earlier)
  const ownerId = req.headers['x-user-id'];
  res.set('x-user-id', ownerId);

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

    /* ---------- PATCH CONTENT (FILES ONLY) ---------- */
    if (content !== undefined) {
      // Only files may have content
      if (node.type !== "file") {
        return res.status(400).json({ error: "Only files have content" });
      }

      // Validate content type
      if (typeof content !== "string" || content.trim() === "") {
        return res.status(400).json({ error: "Content must be a non-empty string" });
      }

      // File server cannot PATCH → service handles delete + post
      await patchContent(id, content);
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
  const uId = req.headers['x-user-id'];
  if (uId) res.setHeader('x-user-id', uId);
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
