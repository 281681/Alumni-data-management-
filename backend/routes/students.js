const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getStudent,
  getStudentStats,
  searchStudents,
  getStudentsByDepartment,
  getStudentsByGraduationYear
} = require('../controllers/studentController');

// Public routes
router.get('/', getAllStudents);
router.get('/search', searchStudents);
router.get('/stats/overview', getStudentStats);
router.get('/department/:department', getStudentsByDepartment);
router.get('/graduation-year/:year', getStudentsByGraduationYear);
router.get('/:id', getStudent);

module.exports = router;
