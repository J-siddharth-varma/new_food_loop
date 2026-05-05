const express = require('express');
const router = express.Router();
const deliveryController = require('../controllers/deliveryController');

// Accept a new delivery assignment
router.post('/accept', deliveryController.acceptDelivery);

// Update delivery status
router.put('/:id/status', deliveryController.updateDeliveryStatus);

// Get all deliveries assigned to a specific volunteer
router.get('/volunteer/:volunteerId', deliveryController.getVolunteerDeliveries);

// Get delivery details for a specific food listing
router.get('/listing/:foodListingId', deliveryController.getListingDelivery);

module.exports = router;
