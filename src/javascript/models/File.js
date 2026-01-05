
/*
  The Node class represents a generic node in a file system hierarchy.
  Its have:
    - id: Unique identifier for the node
    - name: Name of the file or directory
    - parentId: Identifier of the parent directory
    - type: Type of the node ("file" or "dir")
*/
class Node {
  constructor(id, name, parentId, ownerID, type) {
    this.id = id;
    this.name = name;
    this.parentId = parentId;
    this.ownerID = ownerID;
    this.permissions = new Map();
    this.type = type;
    // Flags are per user
    this.flagsByUser = new Map();
    // System folders (Star/Trash) so we can hide them from Home if needed
    this.isSystem = false;
    this.lastAccessedAt = Date.now();    // timestamp (ms)
  }
}
/*
  The FileNode class represents a file in the file system.
  It extends the Node class and adds:
    - fileServerId: Identifier for the file server where the file is stored
*/
class FileNode extends Node {
  constructor(id, name, parentId, ownerID, fileServerId) {
    super(id, name, parentId, ownerID, "file");
    this.fileServerId = fileServerId;
  }
}

/*
  The ImageNode class represents an image file converted to Base64 format.
  It extends FileNode and adds:
    - mimeType: The format (e.g., 'image/jpeg', 'image/png') 
*/
class ImageNode extends FileNode {
  constructor(id, name, parentId, ownerID, fileServerId, mimeType) {
    // Call the parent constructor (FileNode)
    super(id, name, parentId, ownerID, fileServerId);
    
    // Specific to images
    this.type = "image"; // Overwriting the "file" type for specific UI rendering
    this.mimeType = mimeType;
  }
}
/*  The DirectoryNode class represents a directory in the file system.
  It extends the Node class and adds:
    - children: A set of child node identifiers contained within the directory
*/
class DirectoryNode extends Node {
  constructor(id, name, parentId, ownerID) {
    super(id, name, parentId, ownerID, "dir");
    this.children = new Set();
  }

  addChild(nodeId) {
    this.children.add(nodeId);
  }

  removeChild(nodeId) {
    this.children.delete(nodeId);
  }
}

module.exports = { FileNode, DirectoryNode, ImageNode };
