const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard and Analytics
router.get('/dashboard', getDashboardStats);
router.get('/analytics', getSystemAnalytics);
router.get('/logs', getSystemLogs);

// Data Management
router.get('/export/alumni', exportAlumniData);
router.get('/export/events', exportEventData);
router.post('/events/bulk', bulkCreateEvents);
router.post('/notifications/bulk', sendBulkNotifications);

// System Management
router.put('/settings', updateSystemSettings);
router.post('/backup', backupDatabase);
router.post('/restore', restoreDatabase);

module.exports = router;
