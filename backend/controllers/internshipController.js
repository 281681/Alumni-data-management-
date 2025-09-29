const Internship = require('../models/Internship');

// @desc    Get all internships
// @route   GET /api/internships
// @access  Public
const getAllInternships = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status = 'open' } = req.query;

    const filter = { isPublic: true };
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { skills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const internships = await Internship.find(filter)
      .populate('postedBy', 'firstName lastName email profilePicture')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((page - 1) * limit);

    const total = await Internship.countDocuments(filter);

    res.json({
      success: true,
      count: internships.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      internships
    });
  } catch (error) {
    console.error('Get all internships error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching internships' });
  }
};

// @desc    Get single internship
// @route   GET /api/internships/:id
// @access  Public
const getInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('postedBy', 'firstName lastName email profilePicture');

    if (!internship) {
      return res.status(404).json({ success: false, message: 'Internship not found' });
    }

    res.json({ success: true, internship });
  } catch (error) {
    console.error('Get internship error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching internship' });
  }
};

// @desc    Create internship
// @route   POST /api/internships
// @access  Private (Admin or Alumni)
const createInternship = async (req, res) => {
  try {
    const internship = await Internship.create({
      ...req.body,
      postedBy: req.user.id
    });

    const populated = await Internship.findById(internship._id)
      .populate('postedBy', 'firstName lastName email profilePicture');

    res.status(201).json({ success: true, message: 'Internship created', internship: populated });
  } catch (error) {
    console.error('Create internship error:', error);
    res.status(500).json({ success: false, message: 'Server error while creating internship' });
  }
};

// @desc    Update internship
// @route   PUT /api/internships/:id
// @access  Private (Owner or Admin)
const updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    const isOwner = internship.postedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized' });

    const updated = await Internship.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('postedBy', 'firstName lastName email profilePicture');

    res.json({ success: true, message: 'Internship updated', internship: updated });
  } catch (error) {
    console.error('Update internship error:', error);
    res.status(500).json({ success: false, message: 'Server error while updating internship' });
  }
};

// @desc    Delete internship
// @route   DELETE /api/internships/:id
// @access  Private (Owner or Admin)
const deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    const isOwner = internship.postedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized' });

    await Internship.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Internship deleted' });
  } catch (error) {
    console.error('Delete internship error:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting internship' });
  }
};

module.exports = {
  getAllInternships,
  getInternship,
  createInternship,
  updateInternship,
  deleteInternship
};


