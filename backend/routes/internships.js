const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllInternships,
  getInternship,
  createInternship,
  updateInternship,
  deleteInternship
} = require('../controllers/internshipController');

// Public
router.get('/', getAllInternships);
router.get('/:id', getInternship);

// Private
// Allow admins, alumni, and students to create internships
router.post('/', protect, authorize('admin', 'alumni', 'student'), createInternship);
router.put('/:id', protect, updateInternship);
router.delete('/:id', protect, deleteInternship);

module.exports = router;


