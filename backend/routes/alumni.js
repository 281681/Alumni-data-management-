const express = require('express');
const router = express.Router();
const {
  getAllAlumni,
  getAlumni,
  createAlumniProfile,
  updateAlumniProfile,
  deleteAlumniProfile,
  getAlumniStats,
  searchAlumni,
  getAlumniByDepartment,
  getAlumniByGraduationYear,
  getMentors,
  getAlumniByIndustry,
  updateAlumniSkills,
  addAlumniAchievement,
  updateAlumniWorkExperience,
  getAlumniRecommendations
} = require('../controllers/alumniController');
const { protect, authorize } = require('../middleware/auth');
const { validateAlumniProfile } = require('../middleware/validation');

// Public routes
router.get('/', getAllAlumni);
router.get('/search', searchAlumni);
router.get('/stats/overview', getAlumniStats);
router.get('/mentors', getMentors);
router.get('/department/:department', getAlumniByDepartment);
router.get('/graduation-year/:year', getAlumniByGraduationYear);
router.get('/industry/:industry', getAlumniByIndustry);
router.get('/:id', getAlumni);
router.get('/:id/recommendations', getAlumniRecommendations);

// Protected routes
router.post('/', protect, authorize('alumni'), validateAlumniProfile, createAlumniProfile);
router.put('/:id', protect, updateAlumniProfile);
router.put('/:id/skills', protect, updateAlumniSkills);
router.put('/:id/achievements', protect, addAlumniAchievement);
router.put('/:id/work-experience', protect, updateAlumniWorkExperience);
router.delete('/:id', protect, deleteAlumniProfile);

module.exports = router;
