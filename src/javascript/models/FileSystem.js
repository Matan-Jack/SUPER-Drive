// models/FileSystem.js

/**
 * A simple in-memory container for the file system tree.
 * It holds all nodes and provides a map for quick lookups.
 * This class is managed by the FileService.
 */
class FileSystem {
  constructor() {
    /**
     * The root of the file system. This is a conceptual entry point
     * and is not a node itself. Top-level files have `parentId: null`.
     */
    this.root = { id: null, name: 'Root' };

    /**
     * The single source of truth for all nodes (files and directories)
     * in the system, keyed by their unique ID.
     * @type {Map<string, (DirectoryNode|FileNode|ImageNode)>}
     */
    this.nodes = new Map();

    /**
     * A map to quickly find a node's ID using its fileServerId.
     * This is crucial for linking back from C++ server search results.
     * @type {Map<string, string>}
     */
    this.fileServerIdToNodeId = new Map();

    /**
     * A set of node IDs that are considered top-level (i.e., parentId is null).
     * This allows for efficient retrieval of root-level items.
     * @type {Set<string>}
     */
    this.topLevelNodes = new Set();
  }
}

module.exports = { FileSystem };