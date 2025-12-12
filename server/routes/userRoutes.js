const express = require('express');
const router = express.Router();
const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    loginUser,
    getProfile
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

// Create a new user
router.post('/', createUser);

// Login user
router.post('/login', loginUser);

// Get user profile
router.get('/profile', protect, getProfile);

// Get all users (admin only)
router.get('/', protect, admin, getUsers);

// Get a specific user by ID
router.get('/:id', getUserById);

// Update a user by ID
router.put('/:id', updateUser);

// Delete a user by ID
router.delete('/:id', deleteUser);

module.exports = router;
