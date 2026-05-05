const mongoose = require('mongoose');

const foodListingSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: String,
    required: true
  },
  expiryDate: {
    type: Date,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  district: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Requested', 'Assigned', 'Delivered', 'Hidden'],
    default: 'Available'
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

const FoodListing = mongoose.model('FoodListing', foodListingSchema);
module.exports = FoodListing;
