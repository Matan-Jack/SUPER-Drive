// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  imageId: {
    type: String, // This is the ID on the C++ file server
    required: true,
  },
  imageMimeType: {
    type: String,
    required: true,
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  }],
  recent: {
    type: Map,
    of: Number, // fileId -> timestamp
    default: new Map(),
  },
  shared: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  }],
  trashed: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  }],
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete ret._id;
      delete ret.__v;
      delete ret.password; // Never return the password hash
    }
  },
  toObject: {
    virtuals: true
  }
});

// Use a virtual for the 'id' field to match client expectations
UserSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

const User = mongoose.model('User', UserSchema);

module.exports = User;
