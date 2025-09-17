const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const { validateEvent } = require('../middleware/validation');

// Public routes
router.get('/', getAllEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/past', getPastEvents);
router.get('/type/:type', getEventsByType);
router.get('/:id', getEvent);
router.get('/:id/attendees', getEventAttendees);
router.get('/:id/analytics', protect, authorize('admin'), getEventAnalytics);

// Protected routes
router.get('/my/events', protect, getMyEvents);
router.post('/', protect, authorize('admin', 'alumni'), validateEvent, createEvent);
router.post('/:id/duplicate', protect, authorize('admin', 'alumni'), duplicateEvent);
router.put('/:id', protect, updateEvent);
router.put('/:id/status', protect, authorize('admin'), updateEventStatus);
router.delete('/:id', protect, deleteEvent);

// Event registration routes
router.post('/:id/register', protect, registerForEvent);
router.delete('/:id/register', protect, cancelEventRegistration);

// Event feedback route
router.post('/:id/feedback', protect, submitEventFeedback);

module.exports = router;
