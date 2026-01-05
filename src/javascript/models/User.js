//the fields that a user needs to have
class User {
  constructor({ id, username, password, name, imageId }) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.name = name;
    this.imageId = imageId;

    this.homeDirId = homeDirId;   // "home directory of the user"
    this.trashDirId = trashDirId; // "trash directory" for UI
    this.starDirId = starDirId; // "star directory" for UI
  }
}

module.exports = User;
