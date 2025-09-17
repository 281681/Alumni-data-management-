const User = require('../models/User');

// @desc    Get all students
// @route   GET /api/students
// @access  Public
const getAllStudents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      department,
      year,
      search
    } = req.query;

    // Build filter object for students
    const filter = {
      role: 'student',
      isActive: true
    };
    
    if (department) {
      filter['alumniProfile.department'] = new RegExp(department, 'i');
    }
    
    if (year) {
      filter['alumniProfile.graduationYear'] = parseInt(year);
    }

    // Search functionality
    if (search) {
      filter.$or = [
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const students = await User.find(filter)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      count: students.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      students
    });
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students'
    });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Public
const getStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      student
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student'
    });
  }
};

// @desc    Get student statistics
// @route   GET /api/students/stats/overview
// @access  Public
const getStudentStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    
    const yearStats = await User.aggregate([
      {
        $match: { 
          role: 'student', 
          isActive: true,
          'alumniProfile.graduationYear': { $exists: true }
        }
      },
      {
        $group: {
          _id: '$alumniProfile.graduationYear',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    const departmentStats = await User.aggregate([
      {
        $match: { 
          role: 'student', 
          isActive: true,
          'alumniProfile.department': { $exists: true }
        }
      },
      {
        $group: {
          _id: '$alumniProfile.department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const genderStats = await User.aggregate([
      {
        $match: { 
          role: 'student', 
          isActive: true,
          gender: { $exists: true }
        }
      },
      {
        $group: {
          _id: '$gender',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalStudents,
        yearStats,
        departmentStats,
        genderStats
      }
    });
  } catch (error) {
    console.error('Get student stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching student statistics'
    });
  }
};

// @desc    Search students
// @route   GET /api/students/search
// @access  Public
const searchStudents = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const students = await User.find({
      role: 'student',
      isActive: true,
      $or: [
        { firstName: new RegExp(q, 'i') },
        { lastName: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') }
      ]
    })
    .select('firstName lastName email profilePicture')
    .limit(parseInt(limit));

    res.json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Search students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching students'
    });
  }
};

// @desc    Get students by department
// @route   GET /api/students/department/:department
// @access  Public
const getStudentsByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const students = await User.find({ 
      role: 'student',
      isActive: true,
      'alumniProfile.department': new RegExp(department, 'i')
    })
    .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await User.countDocuments({ 
      role: 'student',
      isActive: true,
      'alumniProfile.department': new RegExp(department, 'i')
    });

    res.json({
      success: true,
      count: students.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      students
    });
  } catch (error) {
    console.error('Get students by department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students by department'
    });
  }
};

// @desc    Get students by graduation year
// @route   GET /api/students/graduation-year/:year
// @access  Public
const getStudentsByGraduationYear = async (req, res) => {
  try {
    const { year } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const students = await User.find({ 
      role: 'student',
      isActive: true,
      'alumniProfile.graduationYear': parseInt(year)
    })
    .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await User.countDocuments({ 
      role: 'student',
      isActive: true,
      'alumniProfile.graduationYear': parseInt(year)
    });

    res.json({
      success: true,
      count: students.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      students
    });
  } catch (error) {
    console.error('Get students by graduation year error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching students by graduation year'
    });
  }
};

module.exports = {
  getAllStudents,
  getStudent,
  getStudentStats,
  searchStudents,
  getStudentsByDepartment,
  getStudentsByGraduationYear
};
