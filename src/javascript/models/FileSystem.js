const { FileNode, DirectoryNode } = require("./File");
/*
    The FileSystem class is reponsible to handle all type of nodes in the JS server.
*/
class FileSystem {
  constructor() {
    // Create the root directory
    this.root = new DirectoryNode("root", "root", null);
    this.nodes = new Map();
    this.nodes.set(this.root.id, this.root);
  }

  addNode(node) {
    // Add the new node to the map
    this.nodes.set(node.id, node);
    if (node.parentId) {
      const parent = this.nodes.get(node.parentId);
      if (parent && parent instanceof DirectoryNode) {
        parent.addChild(node.id);
      } 
      else {
        console.error(`Parent directory ${parent} not found or invalid`);
        this.nodes['root'].addChild(node.id);
      }
    } else {
        this.nodes['root'].addChild(node.id);
    }
  }

  getNodeById(id) {
    return this.nodes.get(id);
  }
    removeNode(id) {
        const node = this.nodes.get(id);
        if (node) {
            if (node instanceof DirectoryNode) {
                // Recursively remove children
                for (const childId of node.children) {
                    this.removeNode(childId);
                }
            }
            // Remove from parent's children set
            if (node.parentId) {
                const parent = this.nodes.get(node.parentId);
                if (parent && parent instanceof DirectoryNode) {
                    parent.removeChild(id);
                }
            } else {
                this.nodes['root'].removeChild(id);
            }
            // Finally, remove the node itself
            this.nodes.delete(id);
        }
    }
}

module.exports = {FileSystem};