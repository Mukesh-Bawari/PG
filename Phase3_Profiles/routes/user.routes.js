const express = require('express');
const router = express.Router();

// Import controller
const userController = require('../controllers/user.controller');

// User routes
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);
router.put('/:id/activate', userController.activateUser);
router.put('/:id/deactivate', userController.deactivateUser);

// Profile-related routes
router.get('/:id/preferences', userController.getUserPreferences);
router.put('/:id/preferences', userController.updateUserPreferences);
router.get('/:id/history', userController.getUserHistory);
router.get('/:id/bookmarks', userController.getUserBookmarks);
router.post('/:id/bookmark/:pgId', userController.bookmarkPG);
router.delete('/:id/unbookmark/:pgId', userController.unbookmarkPG);

module.exports = router;