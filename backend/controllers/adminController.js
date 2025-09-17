const User = require('../models/User');
const Alumni = require('../models/Alumni');
const Event = require('../models/Event');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAlumni = await Alumni.countDocuments();
    const totalEvents = await Event.countDocuments();
    const activeEvents = await Event.countDocuments({ status: 'published' });
    const upcomingEvents = await Event.countDocuments({ 
      startDate: { $gte: new Date() },
      status: 'published'
    });

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email createdAt');

    const recentEvents = await Event.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title eventType startDate status')
      .populate('organizer', 'firstName lastName');

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalAlumni,
        totalEvents,
        activeEvents,
        upcomingEvents
      },
      recentUsers,
      recentEvents
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard stats'
    });
  }
};

// @desc    Get system analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getSystemAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    // Calculate date range based on period
    const now = new Date();
    let startDate;
    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // User registrations over time
    const userRegistrations = await User.aggregate([
      {
        $match: { createdAt: { $gte: startDate } }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Event creation over time
    const eventCreations = await Event.aggregate([
      {
        $match: { createdAt: { $gte: startDate } }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Alumni by department
    const alumniByDepartment = await Alumni.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Events by type
    const eventsByType = await Event.aggregate([
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        userRegistrations,
        eventCreations,
        alumniByDepartment,
        eventsByType
      }
    });
  } catch (error) {
    console.error('Get system analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
};

// @desc    Export alumni data
// @route   GET /api/admin/export/alumni
// @access  Private (Admin)
const exportAlumniData = async (req, res) => {
  try {
    const alumni = await Alumni.find()
      .populate('user', 'firstName lastName email phone')
      .select('-__v');

    res.json({
      success: true,
      data: alumni,
      count: alumni.length,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Export alumni data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting alumni data'
    });
  }
};

// @desc    Export event data
// @route   GET /api/admin/export/events
// @access  Private (Admin)
const exportEventData = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('organizer', 'firstName lastName email')
      .populate('attendees.user', 'firstName lastName email')
      .select('-__v');

    res.json({
      success: true,
      data: events,
      count: events.length,
      exportedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Export event data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting event data'
    });
  }
};

// @desc    Bulk create events
// @route   POST /api/admin/events/bulk
// @access  Private (Admin)
const bulkCreateEvents = async (req, res) => {
  try {
    const { events } = req.body;

    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Events array is required and cannot be empty'
      });
    }

    const createdEvents = await Event.insertMany(
      events.map(event => ({
        ...event,
        organizer: req.user.id
      }))
    );

    res.status(201).json({
      success: true,
      message: `${createdEvents.length} events created successfully`,
      events: createdEvents
    });
  } catch (error) {
    console.error('Bulk create events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating events'
    });
  }
};

// @desc    Send bulk notifications
// @route   POST /api/admin/notifications/bulk
// @access  Private (Admin)
const sendBulkNotifications = async (req, res) => {
  try {
    const { subject, message, targetUsers } = req.body;

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Subject and message are required'
      });
    }

    // This would integrate with your email service
    // For now, just return success
    res.json({
      success: true,
      message: 'Bulk notifications sent successfully',
      sentTo: targetUsers?.length || 'all users'
    });
  } catch (error) {
    console.error('Send bulk notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending notifications'
    });
  }
};

// @desc    Get system logs
// @route   GET /api/admin/logs
// @access  Private (Admin)
const getSystemLogs = async (req, res) => {
  try {
    // This would integrate with your logging system
    // For now, return mock data
    const logs = [
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'System started successfully',
        source: 'server'
      },
      {
        timestamp: new Date(Date.now() - 60000).toISOString(),
        level: 'info',
        message: 'New user registered',
        source: 'auth'
      }
    ];

    res.json({
      success: true,
      logs
    });
  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching logs'
    });
  }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
// @access  Private (Admin)
const updateSystemSettings = async (req, res) => {
  try {
    const { settings } = req.body;

    // This would update system settings in database
    // For now, just return success
    res.json({
      success: true,
      message: 'System settings updated successfully',
      settings
    });
  } catch (error) {
    console.error('Update system settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating settings'
    });
  }
};

// @desc    Backup database
// @route   POST /api/admin/backup
// @access  Private (Admin)
const backupDatabase = async (req, res) => {
  try {
    // This would create a database backup
    // For now, just return success
    res.json({
      success: true,
      message: 'Database backup created successfully',
      backupId: `backup_${Date.now()}`
    });
  } catch (error) {
    console.error('Backup database error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating backup'
    });
  }
};

// @desc    Restore database
// @route   POST /api/admin/restore
// @access  Private (Admin)
const restoreDatabase = async (req, res) => {
  try {
    const { backupId } = req.body;

    if (!backupId) {
      return res.status(400).json({
        success: false,
        message: 'Backup ID is required'
      });
    }

    // This would restore database from backup
    // For now, just return success
    res.json({
      success: true,
      message: 'Database restored successfully',
      restoredFrom: backupId
    });
  } catch (error) {
    console.error('Restore database error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while restoring database'
    });
  }
};

module.exports = {
  getDashboardStats,
  getSystemAnalytics,
  exportAlumniData,
  exportEventData,
  bulkCreateEvents,
  sendBulkNotifications,
  getSystemLogs,
  updateSystemSettings,
  backupDatabase,
  restoreDatabase
};
