//the fields that a user needs to have
class User {
  constructor({ id, username, password, name, imageId }) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.name = name;
    this.imageId = imageId;

    this.homeDirId = null;
    this.trashDirId = null;
    this.starDirId = null;

    this.sharedWithMe = new Set();
  }
}

module.exports = User;
