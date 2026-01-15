// models/File.js
const mongoose = require('mongoose');

const FileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['dir', 'file', 'image'],
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    default: null,
    index: true,
  },
  // --- Fields for specific types ---
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  }],
  fileServerId: {
    type: String, // ID on the C++ file server
  },
  mimeType: {
    type: String, // e.g., 'image/png'
  },
  // --- Metadata and Relationships ---
  favoritedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  permissions: {
    type: Map,
    of: [String], // Map<UserId (string), ['read', 'write']>
    default: new Map(),
  },
  trashed: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true, // Ensure virtuals are included in JSON output
    transform: (doc, ret) => {
      // Customize the JSON output
      delete ret._id; // Remove _id
      delete ret.__v; // Remove __v
      
      // Convert permissions Map to a plain object for client-side consumption
      if (doc.permissions && doc.permissions instanceof Map) {
        const permissionsObj = {};
        for (const [key, value] of doc.permissions.entries()) {
          permissionsObj[key] = value;
        }
        ret.permissions = permissionsObj;
      }
    }
  },
  toObject: {
    virtuals: true // Ensure virtuals are included when converting to an object
  }
});

// Create a virtual 'id' property that gets the string representation of '_id'
FileSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

// --- Indexes ---
// Index to efficiently query for files shared with a specific user
FileSchema.index({ "permissions.$*": 1 });

const File = mongoose.model('File', FileSchema);

module.exports = File;
