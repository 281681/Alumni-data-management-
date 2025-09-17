const Event = require('../models/Event');
const User = require('../models/User');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getAllEvents = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      eventType,
      status = 'published',
      startDate,
      endDate,
      search
    } = req.query;

    // Build filter object
    const filter = { isPublic: true };
    
    if (status) {
      filter.status = status;
    }
    
    if (eventType) {
      filter.eventType = eventType;
    }
    
    if (startDate) {
      filter.startDate = { $gte: new Date(startDate) };
    }
    
    if (endDate) {
      filter.endDate = { $lte: new Date(endDate) };
    }

    // Search functionality
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const events = await Event.find(filter)
      .populate('organizer', 'firstName lastName email profilePicture')
      .populate('coOrganizers', 'firstName lastName email profilePicture')
      .select('-__v')
      .sort({ startDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Event.countDocuments(filter);

    res.json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      events
    });
  } catch (error) {
    console.error('Get all events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching events'
    });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName email profilePicture phone')
      .populate('coOrganizers', 'firstName lastName email profilePicture')
      .populate('attendees.user', 'firstName lastName email profilePicture');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching event'
    });
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (Admin or Alumni)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      location,
      coOrganizers,
      capacity,
      registrationRequired,
      registrationDeadline,
      registrationFee,
      tags,
      targetAudience,
      targetGraduationYears,
      requirements,
      resources
    } = req.body;

    const event = await Event.create({
      title,
      description,
      eventType,
      startDate,
      endDate,
      location,
      organizer: req.user.id,
      coOrganizers,
      capacity,
      registrationRequired,
      registrationDeadline,
      registrationFee,
      tags,
      targetAudience,
      targetGraduationYears,
      requirements,
      resources
    });

    const populatedEvent = await Event.findById(event._id)
      .populate('organizer', 'firstName lastName email profilePicture')
      .populate('coOrganizers', 'firstName lastName email profilePicture');

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event: populatedEvent
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating event'
    });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Organizer or Admin)
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user is organizer, co-organizer, or admin
    const isOrganizer = event.organizer.toString() === req.user.id;
    const isCoOrganizer = event.coOrganizers.some(coOrg => coOrg.toString() === req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isOrganizer && !isCoOrganizer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    const {
      title,
      description,
      eventType,
      startDate,
      endDate,
      location,
      coOrganizers,
      capacity,
      registrationRequired,
      registrationDeadline,
      registrationFee,
      tags,
      targetAudience,
      targetGraduationYears,
      requirements,
      resources,
      status
    } = req.body;

    // Update fields
    const updateData = {};
    
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (eventType) updateData.eventType = eventType;
    if (startDate) updateData.startDate = startDate;
    if (endDate) updateData.endDate = endDate;
    if (location) updateData.location = location;
    if (coOrganizers) updateData.coOrganizers = coOrganizers;
    if (capacity) updateData.capacity = capacity;
    if (typeof registrationRequired === 'boolean') updateData.registrationRequired = registrationRequired;
    if (registrationDeadline) updateData.registrationDeadline = registrationDeadline;
    if (registrationFee) updateData.registrationFee = registrationFee;
    if (tags) updateData.tags = tags;
    if (targetAudience) updateData.targetAudience = targetAudience;
    if (targetGraduationYears) updateData.targetGraduationYears = targetGraduationYears;
    if (requirements) updateData.requirements = requirements;
    if (resources) updateData.resources = resources;
    if (status && isAdmin) updateData.status = status;

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('organizer', 'firstName lastName email profilePicture')
     .populate('coOrganizers', 'firstName lastName email profilePicture');

    res.json({
      success: true,
      message: 'Event updated successfully',
      event: updatedEvent
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating event'
    });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Organizer or Admin)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user is organizer or admin
    const isOrganizer = event.organizer.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOrganizer && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting event'
    });
  }
};

// @desc    Register for event
// @route   POST /api/events/:id/register
// @access  Private
const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if event is published
    if (event.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Event is not available for registration'
      });
    }

    // Check if registration is required
    if (!event.registrationRequired) {
      return res.status(400).json({
        success: false,
        message: 'Registration is not required for this event'
      });
    }

    // Check if registration is open
    if (!event.isRegistrationOpen) {
      return res.status(400).json({
        success: false,
        message: 'Registration is closed for this event'
      });
    }

    // Check if user is already registered
    const existingRegistration = event.attendees.find(
      attendee => attendee.user.toString() === req.user.id
    );

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }

    // Add user to attendees
    event.attendees.push({
      user: req.user.id,
      status: 'registered'
    });

    await event.save();

    res.json({
      success: true,
      message: 'Successfully registered for the event'
    });
  } catch (error) {
    console.error('Register for event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while registering for event'
    });
  }
};

// @desc    Cancel event registration
// @route   DELETE /api/events/:id/register
// @access  Private
const cancelEventRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Find user's registration
    const registrationIndex = event.attendees.findIndex(
      attendee => attendee.user.toString() === req.user.id
    );

    if (registrationIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You are not registered for this event'
      });
    }

    // Remove registration
    event.attendees.splice(registrationIndex, 1);
    await event.save();

    res.json({
      success: true,
      message: 'Event registration cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel event registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling event registration'
    });
  }
};

// @desc    Submit event feedback
// @route   POST /api/events/:id/feedback
// @access  Private
const submitEventFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user attended the event
    const attendance = event.attendees.find(
      attendee => attendee.user.toString() === req.user.id && attendee.status === 'attended'
    );

    if (!attendance) {
      return res.status(400).json({
        success: false,
        message: 'You must have attended the event to submit feedback'
      });
    }

    // Check if user already submitted feedback
    const existingFeedback = event.feedback.find(
      fb => fb.user.toString() === req.user.id
    );

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted feedback for this event'
      });
    }

    // Add feedback
    event.feedback.push({
      user: req.user.id,
      rating,
      comment
    });

    // Update average rating
    const totalRatings = event.feedback.length;
    const sumRatings = event.feedback.reduce((sum, fb) => sum + fb.rating, 0);
    event.averageRating = sumRatings / totalRatings;
    event.totalRatings = totalRatings;

    await event.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully'
    });
  } catch (error) {
    console.error('Submit event feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting feedback'
    });
  }
};

// @desc    Get upcoming events
// @route   GET /api/events/upcoming
// @access  Public
const getUpcomingEvents = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const events = await Event.find({
      startDate: { $gte: new Date() },
      status: 'published',
      isPublic: true
    })
    .populate('organizer', 'firstName lastName email profilePicture')
    .sort({ startDate: 1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching upcoming events'
    });
  }
};

// @desc    Get past events
// @route   GET /api/events/past
// @access  Public
const getPastEvents = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const events = await Event.find({
      endDate: { $lt: new Date() },
      status: 'published',
      isPublic: true
    })
    .populate('organizer', 'firstName lastName email profilePicture')
    .sort({ endDate: -1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Get past events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching past events'
    });
  }
};

// @desc    Get events by type
// @route   GET /api/events/type/:type
// @access  Public
const getEventsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const events = await Event.find({
      eventType: type,
      status: 'published',
      isPublic: true
    })
    .populate('organizer', 'firstName lastName email profilePicture')
    .sort({ startDate: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Event.countDocuments({
      eventType: type,
      status: 'published',
      isPublic: true
    });

    res.json({
      success: true,
      count: events.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      events
    });
  } catch (error) {
    console.error('Get events by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching events by type'
    });
  }
};

// @desc    Get my events
// @route   GET /api/events/my/events
// @access  Private
const getMyEvents = async (req, res) => {
  try {
    const { type = 'all' } = req.query;
    
    let filter = {
      $or: [
        { organizer: req.user.id },
        { coOrganizers: req.user.id },
        { 'attendees.user': req.user.id }
      ]
    };

    if (type === 'organized') {
      filter = { organizer: req.user.id };
    } else if (type === 'attending') {
      filter = { 'attendees.user': req.user.id };
    }

    const events = await Event.find(filter)
    .populate('organizer', 'firstName lastName email profilePicture')
    .populate('coOrganizers', 'firstName lastName email profilePicture')
    .sort({ startDate: 1 });

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    console.error('Get my events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching my events'
    });
  }
};

// @desc    Get event attendees
// @route   GET /api/events/:id/attendees
// @access  Public
const getEventAttendees = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
    .populate('attendees.user', 'firstName lastName email profilePicture');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      count: event.attendees.length,
      attendees: event.attendees
    });
  } catch (error) {
    console.error('Get event attendees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching event attendees'
    });
  }
};

// @desc    Update event status
// @route   PUT /api/events/:id/status
// @access  Private (Admin)
const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    event.status = status;
    await event.save();

    res.json({
      success: true,
      message: 'Event status updated successfully',
      event
    });
  } catch (error) {
    console.error('Update event status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating event status'
    });
  }
};

// @desc    Duplicate event
// @route   POST /api/events/:id/duplicate
// @access  Private
const duplicateEvent = async (req, res) => {
  try {
    const originalEvent = await Event.findById(req.params.id);

    if (!originalEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const duplicatedEvent = await Event.create({
      ...originalEvent.toObject(),
      _id: undefined,
      title: `${originalEvent.title} (Copy)`,
      organizer: req.user.id,
      attendees: [],
      feedback: [],
      averageRating: 0,
      totalRatings: 0,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const populatedEvent = await Event.findById(duplicatedEvent._id)
    .populate('organizer', 'firstName lastName email profilePicture');

    res.status(201).json({
      success: true,
      message: 'Event duplicated successfully',
      event: populatedEvent
    });
  } catch (error) {
    console.error('Duplicate event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while duplicating event'
    });
  }
};

// @desc    Get event analytics
// @route   GET /api/events/:id/analytics
// @access  Private (Admin)
const getEventAnalytics = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
    .populate('attendees.user', 'firstName lastName email')
    .populate('feedback.user', 'firstName lastName email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const analytics = {
      totalAttendees: event.attendees.length,
      registeredAttendees: event.attendees.filter(a => a.status === 'registered').length,
      attendedAttendees: event.attendees.filter(a => a.status === 'attended').length,
      cancelledAttendees: event.attendees.filter(a => a.status === 'cancelled').length,
      averageRating: event.averageRating,
      totalRatings: event.totalRatings,
      feedbackCount: event.feedback.length,
      registrationRate: event.capacity ? (event.attendees.length / event.capacity) * 100 : null,
      attendanceRate: event.attendees.length > 0 ? 
        (event.attendees.filter(a => a.status === 'attended').length / event.attendees.length) * 100 : 0
    };

    res.json({
      success: true,
      analytics,
      event: {
        title: event.title,
        startDate: event.startDate,
        endDate: event.endDate,
        capacity: event.capacity
      }
    });
  } catch (error) {
    console.error('Get event analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching event analytics'
    });
  }
};

module.exports = {
  getAllEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelEventRegistration,
  submitEventFeedback,
  getUpcomingEvents,
  getPastEvents,
  getEventsByType,
  getMyEvents,
  getEventAttendees,
  updateEventStatus,
  duplicateEvent,
  getEventAnalytics
};
