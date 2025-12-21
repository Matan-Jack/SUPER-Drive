
//the fields that a file needs to have
class File {
  constructor({ id, name, type, parentId, ownerId }) {
    this.id = id;
    this.name = name;
    this.type = type; // 'file' or 'folder'
    this.parentId = parentId || null; // null indicates root level
    this.ownerId = ownerId;
    this.permissions = []; // Start with empty permissions
  }
}

module.exports = File;
