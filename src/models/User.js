//the fields that a user needs to have
class User {
  constructor({ id, username, password, name, image }) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.name = name;
    this.image = image;
  }
}

module.exports = User;
