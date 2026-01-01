const { FileNode, DirectoryNode } = require("./File");
/*
    The FileSystem class is reponsible to handle all type of nodes in the JS server.
*/
class FileSystem {
  constructor() {
    // Create the root directory
    this.root = new DirectoryNode("root", "/", null);
    this.nodes = new Map();
    this.nodes.set(this.root.id, this.root);

    // Create a directory for server data that is not under the root
    const serverData = new DirectoryNode("/server_data", "server_data", null, "system");
    this.nodes.set(serverData.id, serverData);

    // Create a directory for user images under the server_data directory
    const usersImgDir = new DirectoryNode("/server_data/users_img", "users_img", serverData.id, "system");
    this.nodes.set(usersImgDir.id, usersImgDir);
    serverData.addChild(usersImgDir.id);

    // Map for fast conversion from fileServerId to nodeId
    this.fIdToIdMap = new Map();
  }

  addNode(node) {
    // Add the new node to the map
    this.nodes.set(node.id, node);
    let parent = this.nodes.get(node.parentId);

    // If the node has a fileServerId, map it to its nodeId for quick lookups
    if (node.fileServerId) {
      this.fIdToIdMap.set(node.fileServerId, node.id);
    }

    // If parent doesn't exist or isn't a directory, default to root
    if (!parent || parent.type !== 'dir') {
      if (node.parentId && node.parentId !== this.root.id) {
        console.error(`Parent directory ${node.parentId} not found or invalid, defaulting to root.`);
      }
      parent = this.root;
      node.parentId = this.root.id; // Explicitly set parentId on the node
    }

    parent.addChild(node.id);
  }

  getNodeById(id) {
    return this.nodes.get(id);
  }

  // Fast conversion method using the map
  mapFidToId(fileServerId) {
    return this.fIdToIdMap.get(fileServerId);
  }

    removeNode(id) {
        const node = this.nodes.get(id);
        if (node) {
            // If the node has a fileServerId, remove it from the conversion map
            if (node.fileServerId) {
              this.fIdToIdMap.delete(node.fileServerId);
            }
            if (node.type === 'dir') {
                // Recursively remove children
                for (const childId of node.children) {
                    this.removeNode(childId);
                }
            }
            // Remove from parent's children set
            if (node.parentId) {
                const parent = this.nodes.get(node.parentId);
                if (parent && parent.type === 'dir') {
                    parent.removeChild(id);
                }
            } else {
                this.nodes.get('root').removeChild(id);
            }
            // Finally, remove the node itself
            this.nodes.delete(id);
        }
    }
}

module.exports = {FileSystem};