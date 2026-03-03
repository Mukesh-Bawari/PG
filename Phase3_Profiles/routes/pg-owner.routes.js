const express = require('express');
const router = express.Router();

// Import controller
const pgOwnerController = require('../controllers/pg-owner.controller');

// PG Owner routes
router.get('/', pgOwnerController.getAllPGOwners);
router.get('/:id', pgOwnerController.getPGOwnerById);
router.post('/', pgOwnerController.createPGOwner);
router.put('/:id', pgOwnerController.updatePGOwner);
router.delete('/:id', pgOwnerController.deletePGOwner);
router.put('/:id/verify', pgOwnerController.verifyPGOwner);
router.put('/:id/unverify', pgOwnerController.unverifyPGOwner);

// Property management routes
router.get('/:id/properties', pgOwnerController.getOwnerProperties);
router.post('/:id/properties', pgOwnerController.addProperty);
router.put('/:id/properties/:propertyId', pgOwnerController.updateProperty);
router.delete('/:id/properties/:propertyId', pgOwnerController.deleteProperty);

// Property listing management
router.get('/:id/listings', pgOwnerController.getOwnerListings);
router.put('/:id/listings/:listingId/activate', pgOwnerController.activateListing);
router.put('/:id/listings/:listingId/deactivate', pgOwnerController.deactivateListing);

module.exports = router;