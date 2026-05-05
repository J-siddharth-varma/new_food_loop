const Delivery = require('../models/Delivery');
const FoodListing = require('../models/FoodListing');

// Accept a delivery assignment
exports.acceptDelivery = async (req, res) => {
  try {
    const { foodListingId, volunteerId } = req.body;

    const listing = await FoodListing.findById(foodListingId).populate('donorId').populate('requestedBy');
    
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.status !== 'Requested') return res.status(400).json({ message: 'Listing is not available for assignment' });

    // Create the delivery record
    const newDelivery = new Delivery({
      foodListingId: listing._id,
      volunteerId,
      donorId: listing.donorId._id,
      ngoId: listing.requestedBy._id,
      pickupLocation: `${listing.district}, ${listing.state}`,
      status: 'Pending_Pickup'
    });

    const savedDelivery = await newDelivery.save();

    // Update Food Listing
    listing.status = 'Assigned';
    listing.assignedTo = volunteerId;
    await listing.save();

    res.status(201).json({ message: 'Delivery accepted', delivery: savedDelivery, listing });
  } catch (error) {
    res.status(500).json({ message: 'Error accepting delivery', error: error.message });
  }
};

// Update delivery status
exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const delivery = await Delivery.findById(id);
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    delivery.status = status;

    if (status === 'Picked_Up') delivery.pickupTime = new Date();
    if (status === 'Completed') delivery.deliveryTime = new Date();

    const updatedDelivery = await delivery.save();

    // If completed, update the main food listing as well
    if (status === 'Completed') {
      const listing = await FoodListing.findById(delivery.foodListingId);
      if (listing) {
         listing.status = 'Delivered';
         await listing.save();
      }
    }

    res.status(200).json({ message: 'Status updated', delivery: updatedDelivery });
  } catch (error) {
    res.status(500).json({ message: 'Error updating status', error: error.message });
  }
};

// Fetch deliveries for a specific volunteer
exports.getVolunteerDeliveries = async (req, res) => {
  try {
    const { volunteerId } = req.params;
    const deliveries = await Delivery.find({ volunteerId })
      .populate('foodListingId')
      .populate('donorId', 'username state district')
      .populate('ngoId', 'username state district')
      .sort({ createdAt: -1 });
    
    res.status(200).json(deliveries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching deliveries', error: error.message });
  }
};

// Fetch a specific delivery based on a food listing (Used by Donor/NGO dashboards)
exports.getListingDelivery = async (req, res) => {
  try {
    const { foodListingId } = req.params;
    const delivery = await Delivery.findOne({ foodListingId })
       .populate('volunteerId', 'username');
       
    if (!delivery) return res.status(404).json({ message: 'Delivery not yet initiated' });
    
    res.status(200).json(delivery);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching delivery', error: error.message });
  }
};
