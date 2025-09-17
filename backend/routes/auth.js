const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  logout,
  refreshToken,
  updateProfilePicture,
  deleteAccount,
  getAllUsers,
  updateUserRole,
  deactivateUser,
  getUserStats
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const {
  validateUserRegistration,
  validateUserLogin,
  validatePasswordReset,
  validateNewPassword
} = require('../middleware/validation');

// Public routes
router.post('/register', validateUserRegistration, register);
router.post('/login', validateUserLogin, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', validatePasswordReset, forgotPassword);
router.put('/reset-password/:token', validateNewPassword, resetPassword);
router.get('/verify-email/:token', verifyEmail);

// Protected routes
router.get('/me', protect, getMe);
router.get('/stats', protect, authorize('admin'), getUserStats);
router.put('/profile', protect, updateProfile);
router.put('/profile/picture', protect, updateProfilePicture);
router.put('/change-password', protect, validateNewPassword, changePassword);
router.delete('/account', protect, deleteAccount);

// Admin routes
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole);
router.put('/users/:id/deactivate', protect, authorize('admin'), deactivateUser);

module.exports = router;
