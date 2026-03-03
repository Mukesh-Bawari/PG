const express = require('express');
const router = express.Router();

// Import controller
const profileController = require('../controllers/profile.controller');

// Profile routes
router.get('/', profileController.getAllProfiles);
router.get('/:id', profileController.getProfileById);
router.put('/:id', profileController.updateProfile);
router.put('/:id/avatar', profileController.updateAvatar);
router.put('/:id/cover-photo', profileController.updateCoverPhoto);

// Profile verification routes
router.put('/:id/verify', profileController.verifyProfile);
router.put('/:id/unverify', profileController.unverifyProfile);

// Profile privacy settings
router.get('/:id/privacy', profileController.getPrivacySettings);
router.put('/:id/privacy', profileController.updatePrivacySettings);

// Profile social links
router.get('/:id/social-links', profileController.getSocialLinks);
router.put('/:id/social-links', profileController.updateSocialLinks);

// Profile notifications
router.get('/:id/notifications', profileController.getNotificationSettings);
router.put('/:id/notifications', profileController.updateNotificationSettings);

module.exports = router;