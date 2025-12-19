
//the fields that a file needs to have
class File {
  constructor({ id, name, path, ownerId, permissions, isPublic, content }) {
    this.id = id;
    this.name = name;
    this.path = path;
    this.ownerId = ownerId;
    this.permissions = permissions;
    this.isPublic = isPublic;
    this.content = content;
  }
}

module.exports = File;
