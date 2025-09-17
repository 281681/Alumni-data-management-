const Alumni = require('../models/Alumni');
const User = require('../models/User');

// @desc    Get all alumni
// @route   GET /api/alumni
// @access  Public
const getAllAlumni = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      graduationYear,
      department,
      industry,
      isAvailableForMentorship,
      isAvailableForHiring,
      search
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (graduationYear) {
      filter.graduationYear = parseInt(graduationYear);
    }
    
    if (department) {
      filter.department = new RegExp(department, 'i');
    }
    
    if (industry) {
      filter.industry = new RegExp(industry, 'i');
    }
    
    if (isAvailableForMentorship === 'true') {
      filter.isAvailableForMentorship = true;
    }
    
    if (isAvailableForHiring === 'true') {
      filter.isAvailableForHiring = true;
    }

    // Search functionality
    if (search) {
      // First, find users that match the search term
      const matchingUsers = await User.find({
        $or: [
          { firstName: new RegExp(search, 'i') },
          { lastName: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') }
        ]
      }).select('_id');
      
      const userIds = matchingUsers.map(user => user._id);
      
      filter.$or = [
        { studentId: new RegExp(search, 'i') },
        { currentJobTitle: new RegExp(search, 'i') },
        { currentCompany: new RegExp(search, 'i') },
        { skills: { $in: [new RegExp(search, 'i')] } },
        { department: new RegExp(search, 'i') },
        { industry: new RegExp(search, 'i') }
      ];
      
      // If we found matching users, include them in the search
      if (userIds.length > 0) {
        filter.$or.push({ user: { $in: userIds } });
      }
    }

    const alumni = await Alumni.find(filter)
      .populate('user', 'firstName lastName email profilePicture phone')
      .select('-__v')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alumni.countDocuments(filter);

    res.json({
      success: true,
      count: alumni.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      alumni
    });
  } catch (error) {
    console.error('Get all alumni error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni'
    });
  }
};

// @desc    Get single alumni
// @route   GET /api/alumni/:id
// @access  Public
const getAlumni = async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id)
      .populate('user', 'firstName lastName email profilePicture phone dateOfBirth gender address');

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni not found'
      });
    }

    res.json({
      success: true,
      alumni
    });
  } catch (error) {
    console.error('Get alumni error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni'
    });
  }
};

// @desc    Create alumni profile
// @route   POST /api/alumni
// @access  Private (Alumni only)
const createAlumniProfile = async (req, res) => {
  try {
    const {
      studentId,
      graduationYear,
      degree,
      department,
      specialization,
      currentJobTitle,
      currentCompany,
      industry,
      workExperience,
      skills,
      achievements,
      socialLinks,
      bio,
      isAvailableForMentorship,
      mentorshipAreas,
      isAvailableForHiring,
      jobPreferences,
      contactPreferences,
      privacySettings
    } = req.body;

    // Check if alumni profile already exists
    const existingAlumni = await Alumni.findOne({ user: req.user.id });
    if (existingAlumni) {
      return res.status(400).json({
        success: false,
        message: 'Alumni profile already exists'
      });
    }

    // Check if student ID is already taken
    const existingStudentId = await Alumni.findOne({ studentId });
    if (existingStudentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID already exists'
      });
    }

    const alumni = await Alumni.create({
      user: req.user.id,
      studentId,
      graduationYear,
      degree,
      department,
      specialization,
      currentJobTitle,
      currentCompany,
      industry,
      workExperience,
      skills,
      achievements,
      socialLinks,
      bio,
      isAvailableForMentorship,
      mentorshipAreas,
      isAvailableForHiring,
      jobPreferences,
      contactPreferences,
      privacySettings
    });

    const populatedAlumni = await Alumni.findById(alumni._id)
      .populate('user', 'firstName lastName email profilePicture phone');

    res.status(201).json({
      success: true,
      message: 'Alumni profile created successfully',
      alumni: populatedAlumni
    });
  } catch (error) {
    console.error('Create alumni profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating alumni profile'
    });
  }
};

// @desc    Update alumni profile
// @route   PUT /api/alumni/:id
// @access  Private (Owner or Admin)
const updateAlumniProfile = async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    // Check if user owns this profile or is admin
    if (alumni.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    const {
      studentId,
      graduationYear,
      degree,
      department,
      specialization,
      currentJobTitle,
      currentCompany,
      industry,
      workExperience,
      skills,
      achievements,
      socialLinks,
      bio,
      isAvailableForMentorship,
      mentorshipAreas,
      isAvailableForHiring,
      jobPreferences,
      contactPreferences,
      privacySettings
    } = req.body;

    // Check if student ID is already taken by another alumni
    if (studentId && studentId !== alumni.studentId) {
      const existingStudentId = await Alumni.findOne({ 
        studentId, 
        _id: { $ne: req.params.id } 
      });
      if (existingStudentId) {
        return res.status(400).json({
          success: false,
          message: 'Student ID already exists'
        });
      }
    }

    // Update fields
    const updateData = {
      lastProfileUpdate: new Date()
    };

    if (studentId) updateData.studentId = studentId;
    if (graduationYear) updateData.graduationYear = graduationYear;
    if (degree) updateData.degree = degree;
    if (department) updateData.department = department;
    if (specialization) updateData.specialization = specialization;
    if (currentJobTitle) updateData.currentJobTitle = currentJobTitle;
    if (currentCompany) updateData.currentCompany = currentCompany;
    if (industry) updateData.industry = industry;
    if (workExperience) updateData.workExperience = workExperience;
    if (skills) updateData.skills = skills;
    if (achievements) updateData.achievements = achievements;
    if (socialLinks) updateData.socialLinks = socialLinks;
    if (bio) updateData.bio = bio;
    if (typeof isAvailableForMentorship === 'boolean') updateData.isAvailableForMentorship = isAvailableForMentorship;
    if (mentorshipAreas) updateData.mentorshipAreas = mentorshipAreas;
    if (typeof isAvailableForHiring === 'boolean') updateData.isAvailableForHiring = isAvailableForHiring;
    if (jobPreferences) updateData.jobPreferences = jobPreferences;
    if (contactPreferences) updateData.contactPreferences = contactPreferences;
    if (privacySettings) updateData.privacySettings = privacySettings;

    const updatedAlumni = await Alumni.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'firstName lastName email profilePicture phone');

    res.json({
      success: true,
      message: 'Alumni profile updated successfully',
      alumni: updatedAlumni
    });
  } catch (error) {
    console.error('Update alumni profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating alumni profile'
    });
  }
};

// @desc    Delete alumni profile
// @route   DELETE /api/alumni/:id
// @access  Private (Owner or Admin)
const deleteAlumniProfile = async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    // Check if user owns this profile or is admin
    if (alumni.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this profile'
      });
    }

    await Alumni.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Alumni profile deleted successfully'
    });
  } catch (error) {
    console.error('Delete alumni profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting alumni profile'
    });
  }
};

// @desc    Get alumni statistics
// @route   GET /api/alumni/stats/overview
// @access  Public
const getAlumniStats = async (req, res) => {
  try {
    const totalAlumni = await Alumni.countDocuments();
    
    const graduationYearStats = await Alumni.aggregate([
      {
        $group: {
          _id: '$graduationYear',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: -1 } }
    ]);

    const departmentStats = await Alumni.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const industryStats = await Alumni.aggregate([
      {
        $match: { industry: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: '$industry',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const mentorshipStats = await Alumni.aggregate([
      {
        $group: {
          _id: '$isAvailableForMentorship',
          count: { $sum: 1 }
        }
      }
    ]);

    const hiringStats = await Alumni.aggregate([
      {
        $group: {
          _id: '$isAvailableForHiring',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalAlumni,
        graduationYearStats,
        departmentStats,
        industryStats,
        mentorshipStats,
        hiringStats
      }
    });
  } catch (error) {
    console.error('Get alumni stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni statistics'
    });
  }
};

// @desc    Search alumni
// @route   GET /api/alumni/search
// @access  Public
const searchAlumni = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const alumni = await Alumni.find({
      $or: [
        { studentId: new RegExp(q, 'i') },
        { currentJobTitle: new RegExp(q, 'i') },
        { currentCompany: new RegExp(q, 'i') },
        { skills: { $in: [new RegExp(q, 'i')] } }
      ]
    })
    .populate('user', 'firstName lastName email profilePicture')
    .limit(parseInt(limit))
    .select('studentId currentJobTitle currentCompany skills');

    res.json({
      success: true,
      count: alumni.length,
      alumni
    });
  } catch (error) {
    console.error('Search alumni error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching alumni'
    });
  }
};

// @desc    Get alumni by department
// @route   GET /api/alumni/department/:department
// @access  Public
const getAlumniByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const alumni = await Alumni.find({ 
      department: new RegExp(department, 'i') 
    })
    .populate('user', 'firstName lastName email profilePicture')
    .sort({ graduationYear: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Alumni.countDocuments({ 
      department: new RegExp(department, 'i') 
    });

    res.json({
      success: true,
      count: alumni.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      alumni
    });
  } catch (error) {
    console.error('Get alumni by department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni by department'
    });
  }
};

// @desc    Get alumni by graduation year
// @route   GET /api/alumni/graduation-year/:year
// @access  Public
const getAlumniByGraduationYear = async (req, res) => {
  try {
    const { year } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const alumni = await Alumni.find({ graduationYear: parseInt(year) })
    .populate('user', 'firstName lastName email profilePicture')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Alumni.countDocuments({ graduationYear: parseInt(year) });

    res.json({
      success: true,
      count: alumni.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      alumni
    });
  } catch (error) {
    console.error('Get alumni by graduation year error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni by graduation year'
    });
  }
};

// @desc    Get mentors
// @route   GET /api/alumni/mentors
// @access  Public
const getMentors = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const mentors = await Alumni.find({ isAvailableForMentorship: true })
    .populate('user', 'firstName lastName email profilePicture')
    .select('mentorshipAreas currentJobTitle currentCompany skills')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Alumni.countDocuments({ isAvailableForMentorship: true });

    res.json({
      success: true,
      count: mentors.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      mentors
    });
  } catch (error) {
    console.error('Get mentors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching mentors'
    });
  }
};

// @desc    Get alumni by industry
// @route   GET /api/alumni/industry/:industry
// @access  Public
const getAlumniByIndustry = async (req, res) => {
  try {
    const { industry } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const alumni = await Alumni.find({ 
      industry: new RegExp(industry, 'i') 
    })
    .populate('user', 'firstName lastName email profilePicture')
    .sort({ graduationYear: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Alumni.countDocuments({ 
      industry: new RegExp(industry, 'i') 
    });

    res.json({
      success: true,
      count: alumni.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      alumni
    });
  } catch (error) {
    console.error('Get alumni by industry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching alumni by industry'
    });
  }
};

// @desc    Update alumni skills
// @route   PUT /api/alumni/:id/skills
// @access  Private
const updateAlumniSkills = async (req, res) => {
  try {
    const { skills } = req.body;
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    if (alumni.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    alumni.skills = skills;
    await alumni.save();

    res.json({
      success: true,
      message: 'Skills updated successfully',
      skills: alumni.skills
    });
  } catch (error) {
    console.error('Update alumni skills error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating skills'
    });
  }
};

// @desc    Add alumni achievement
// @route   PUT /api/alumni/:id/achievements
// @access  Private
const addAlumniAchievement = async (req, res) => {
  try {
    const { achievement } = req.body;
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    if (alumni.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    alumni.achievements.push(achievement);
    await alumni.save();

    res.json({
      success: true,
      message: 'Achievement added successfully',
      achievements: alumni.achievements
    });
  } catch (error) {
    console.error('Add alumni achievement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding achievement'
    });
  }
};

// @desc    Update alumni work experience
// @route   PUT /api/alumni/:id/work-experience
// @access  Private
const updateAlumniWorkExperience = async (req, res) => {
  try {
    const { workExperience } = req.body;
    const alumni = await Alumni.findById(req.params.id);

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    if (alumni.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    alumni.workExperience = workExperience;
    await alumni.save();

    res.json({
      success: true,
      message: 'Work experience updated successfully',
      workExperience: alumni.workExperience
    });
  } catch (error) {
    console.error('Update alumni work experience error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating work experience'
    });
  }
};

// @desc    Get alumni recommendations
// @route   GET /api/alumni/:id/recommendations
// @access  Public
const getAlumniRecommendations = async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id);
    
    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    // Find similar alumni based on department, industry, and skills
    const recommendations = await Alumni.find({
      _id: { $ne: alumni._id },
      $or: [
        { department: alumni.department },
        { industry: alumni.industry },
        { skills: { $in: alumni.skills } }
      ]
    })
    .populate('user', 'firstName lastName email profilePicture')
    .limit(5)
    .select('currentJobTitle currentCompany skills department industry');

    res.json({
      success: true,
      recommendations
    });
  } catch (error) {
    console.error('Get alumni recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching recommendations'
    });
  }
};

module.exports = {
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
};
