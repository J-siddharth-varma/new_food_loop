const FoodListing = require('../models/FoodListing');
const User = require('../models/User');

// Create a new food listing
exports.createListing = async (req, res) => {
  try {
    const { donorId, description, quantity, expiryDate } = req.body;
    let { state, district } = req.body;
    
    // Fallback: If local storage payload was stale and missing location, pull directly from DB
    if (!state || !district) {
      const donor = await User.findById(donorId);
      if (donor) {
        state = state || donor.state || 'Unknown';
        district = district || donor.district || 'Unknown';
      } else {
        state = state || 'Unknown';
        district = district || 'Unknown';
      }
    }

    const newListing = new FoodListing({
      donorId,
      description,
      quantity,
      expiryDate,
      state,
      district
    });

    const savedListing = await newListing.save();
    res.status(201).json({ message: 'Listing created', listing: savedListing });
  } catch (error) {
    res.status(500).json({ message: 'Error creating listing', error: error.message });
  }
};

// Get all specific listings mapped to a Donor
exports.getDonorListings = async (req, res) => {
  try {
    const { donorId } = req.params;
    const listings = await FoodListing.find({ donorId }).sort({ createdAt: -1 });
    res.status(200).json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching donor listings', error: error.message });
  }
};

// Search global listings (Used by NGO)
exports.searchListings = async (req, res) => {
  try {
    const { state, district } = req.query;
    
    // Construct search filter
    let query = { status: 'Available' };
    if (state) query.state = state;
    if (district) query.district = district;

    const listings = await FoodListing.find(query).populate('donorId', 'username').sort({ createdAt: -1 });
    res.status(200).json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Error searching listings', error: error.message });
  }
};

// Search requested listings (Used by Volunteer)
exports.getRequestedListings = async (req, res) => {
  try {
    const { state, district } = req.query;
    let query = { status: 'Requested' };
    if (state) query.state = state;
    if (district) query.district = district;

    const listings = await FoodListing.find(query)
      .populate('donorId', 'username state district')
      .populate('requestedBy', 'username state district')
      .sort({ createdAt: -1 });
      
    res.status(200).json(listings);
  } catch (error) {
    res.status(500).json({ message: 'Error searching requested listings', error: error.message });
  }
};

// Update status to 'Requested' by an NGO
exports.requestListing = async (req, res) => {
  try {
    const { id } = req.params;
    const { ngoId } = req.body; // Provided by auth token or direct payload

    const listing = await FoodListing.findById(id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (listing.status !== 'Available') return res.status(400).json({ message: 'Listing is no longer available' });

    listing.status = 'Requested';
    listing.requestedBy = ngoId;

    const savedListing = await listing.save();
    res.status(200).json({ message: 'Food successfully requested', listing: savedListing });

  } catch (error) {
    res.status(500).json({ message: 'Error requesting listing', error: error.message });
  }
};

// NGO grabbing their own requests to see progress
exports.getNgoRequests = async (req, res) => {
  try {
    const { ngoId } = req.params;
    const requests = await FoodListing.find({ requestedBy: ngoId })
      .populate('donorId', 'username')
      .sort({ updatedAt: -1 });
      
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching NGO requests', error: error.message });
  }
};
