const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

// POST a new food listing
router.post('/', foodController.createListing);

// GET listings strictly by Donor ID
router.get('/donor/:donorId', foodController.getDonorListings);

// GET search active listings filtered safely
router.get('/', foodController.searchListings);

// GET search requested listings
router.get('/requested', foodController.getRequestedListings);

// GET NGO's own requested listings
router.get('/ngo/:ngoId/requests', foodController.getNgoRequests);

// PUT Request a listing modifying state -> Requested
router.put('/request/:id', foodController.requestListing);

module.exports = router;
