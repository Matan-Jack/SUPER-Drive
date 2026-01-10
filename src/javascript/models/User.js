// models/User.js

/**
 * Represents a user in the system.
 */
class User {
  /**
   * @param {object} config - The user configuration.
   * @param {string} config.id - The unique identifier for the user.
   * @param {string} config.username - The user's login name.
   * @param {string} config.password - The user's password (hashed).
   * @param {string} [config.name] - The user's display name.
   * @param {string} [config.imageId] - The file ID for the user's avatar.
   */
  constructor({ id, username, password, name = '', imageId = null }) {
    if (!id || !username || !password) {
      throw new Error('User requires id, username, and password');
    }

    this.id = id;
    this.username = username;
    this.password = password;
    this.name = name;
    this.imageId = imageId;

    /**
     * A set of file IDs that the user has marked as a favorite.
     * @type {Set<string>}
     */
    this.favorites = new Set();

    /**
     * A map of recently accessed file IDs to their last access timestamp.
     * This allows for sorting by most recent.
     * @type {Map<string, number>}
     */
    this.recent = new Map();

    /**
     * A set of file IDs that are shared with the user.
     * @type {Set<string>}
     */
    this.shared = new Set();

    /**
     * A set of file IDs that the user has moved to the trash.
     * @type {Set<string>}
     */
    this.trashed = new Set();
  }
}

module.exports = User;