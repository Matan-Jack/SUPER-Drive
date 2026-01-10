// models/File.js

/**
 * Base class for all nodes in the file system.
 */
class BaseNode {
  /**
   * @param {string} id - The unique identifier for the node.
   * @param {string} name - The name of the node.
   * @param {string|null} parentId - The ID of the parent directory. null for root nodes.
   * @param {string} ownerId - The ID of the user who owns the node.
   * @param {'dir'|'file'|'image'} type - The type of the node.
   */
  constructor(id, name, parentId, ownerId, type) {
    if (!id || !name || !ownerId || !type) {
      throw new Error('BaseNode requires id, name, ownerId, and type');
    }
    this.id = id;
    this.name = name;
    this.parentId = parentId;
    this.ownerId = ownerId;
    this.type = type;
    this.favoritedBy = new Set();

    // Permissions will be handled in Phase 2, but the structure is here.
    // Maps a userID to an array of permissions: [canRead, canWrite]
    this.permissions = new Map();
    this.trashed = false;
  }
}

/**
 * Represents a directory, which can contain other nodes.
 */
class DirectoryNode extends BaseNode {
  constructor(id, name, parentId, ownerId) {
    super(id, name, parentId, ownerId, 'dir');
    /**
     * A set of child node IDs.
     * @type {Set<string>}
     */
    this.children = new Set();
  }
}

/**
 * Represents a generic file with content stored on the file server.
 */
class FileNode extends BaseNode {
  /**
   * @param {string} id - The unique identifier for the node.
   * @param {string} name - The name of the node.
   * @param {string|null} parentId - The ID of the parent directory.
   * @param {string} ownerId - The ID of the user who owns the node.
   * @param {string} fileServerId - The ID used to reference the content on the C++ file server.
   */
  constructor(id, name, parentId, ownerId, fileServerId) {
    super(id, name, parentId, ownerId, 'file');
    if (!fileServerId) {
      throw new Error('FileNode requires a fileServerId');
    }
    this.fileServerId = fileServerId;
  }
}

/**
 * Represents an image file, a specialized type of FileNode.
 */
class ImageNode extends FileNode {
  /**
   * @param {string} id
   * @param {string} name
   * @param {string|null} parentId
   * @param {string} ownerId
   * @param {string} fileServerId
   * @param {string} mimeType - The MIME type of the image (e.g., 'image/png').
   */
  constructor(id, name, parentId, ownerId, fileServerId, mimeType) {
    super(id, name, parentId, ownerId, fileServerId);
    this.type = 'image'; // Override base type
    this.mimeType = mimeType || 'application/octet-stream';
  }
}

module.exports = {
  DirectoryNode,
  FileNode,
  ImageNode,
};