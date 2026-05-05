const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  foodListingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodListing',
    required: true
  },
  volunteerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  donorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ngoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pickupLocation: {
    type: String,
    required: true
  },
  deliveryLocation: {
    type: String, // E.g., NGO's location
  },
  status: {
    type: String,
    enum: ['Pending_Pickup', 'Picked_Up', 'In_Transit', 'Completed'],
    default: 'Pending_Pickup'
  },
  pickupTime: {
    type: Date
  },
  deliveryTime: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Delivery', deliverySchema);
