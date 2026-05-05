const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['Donor', 'NGO', 'Volunteer'],
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  state: {
    type: String,
  },
  district: {
    type: String,
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);
module.exports = User;
