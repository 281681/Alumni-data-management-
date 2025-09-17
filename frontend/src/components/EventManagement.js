import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  ClockIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const EventManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'networking',
    startDate: '',
    endDate: '',
    location: {
      type: 'physical',
      address: '',
      city: '',
      state: '',
      country: '',
      virtualLink: ''
    },
    capacity: '',
    registrationRequired: true,
    registrationDeadline: '',
    registrationFee: {
      amount: 0,
      currency: 'USD',
      description: ''
    },
    tags: [],
    targetAudience: 'all',
    requirements: []
  });

  // Fetch events
  const { data: eventsData, isLoading } = useQuery(
    'admin-events',
    () => axios.get('/api/events', {
      params: { status: 'all' }
    }),
    {
      select: (response) => response.data,
      enabled: user?.role === 'admin'
    }
  );

  // Create event mutation
  const createEventMutation = useMutation(
    (eventData) => axios.post('/api/events', eventData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-events');
        setShowModal(false);
        resetForm();
        toast.success('Event created successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create event');
      }
    }
  );

  // Update event mutation
  const updateEventMutation = useMutation(
    ({ id, eventData }) => axios.put(`/api/events/${id}`, eventData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-events');
        setShowModal(false);
        setEditingEvent(null);
        resetForm();
        toast.success('Event updated successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update event');
      }
    }
  );

  // Delete event mutation
  const deleteEventMutation = useMutation(
    (id) => axios.delete(`/api/events/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-events');
        toast.success('Event deleted successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete event');
      }
    }
  );

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      eventType: 'networking',
      startDate: '',
      endDate: '',
      location: {
        type: 'physical',
        address: '',
        city: '',
        state: '',
        country: '',
        virtualLink: ''
      },
      capacity: '',
      registrationRequired: true,
      registrationDeadline: '',
      registrationFee: {
        amount: 0,
        currency: 'USD',
        description: ''
      },
      tags: [],
      targetAudience: 'all',
      requirements: []
    });
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      eventType: event.eventType,
      startDate: format(new Date(event.startDate), 'yyyy-MM-dd\'T\'HH:mm'),
      endDate: format(new Date(event.endDate), 'yyyy-MM-dd\'T\'HH:mm'),
      location: {
        type: event.location?.type || 'physical',
        address: event.location?.address || '',
        city: event.location?.city || '',
        state: event.location?.state || '',
        country: event.location?.country || '',
        virtualLink: event.location?.virtualLink || ''
      },
      capacity: event.capacity || '',
      registrationRequired: event.registrationRequired,
      registrationDeadline: event.registrationDeadline ? format(new Date(event.registrationDeadline), 'yyyy-MM-dd\'T\'HH:mm') : '',
      registrationFee: {
        amount: event.registrationFee?.amount || 0,
        currency: event.registrationFee?.currency || 'USD',
        description: event.registrationFee?.description || ''
      },
      tags: event.tags || [],
      targetAudience: event.targetAudience || 'all',
      requirements: event.requirements || []
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
      registrationFee: {
        ...formData.registrationFee,
        amount: parseFloat(formData.registrationFee.amount)
      }
    };

    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent._id, eventData: submitData });
    } else {
      createEventMutation.mutate(submitData);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteEventMutation.mutate(id);
    }
  };

  const addTag = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      setFormData({
        ...formData,
        tags: [...formData.tags, e.target.value.trim()]
      });
      e.target.value = '';
    }
  };

  const removeTag = (index) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((_, i) => i !== index)
    });
  };

  const addRequirement = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      setFormData({
        ...formData,
        requirements: [...formData.requirements, e.target.value.trim()]
      });
      e.target.value = '';
    }
  };

  const removeRequirement = (index) => {
    setFormData({
      ...formData,
      requirements: formData.requirements.filter((_, i) => i !== index)
    });
  };

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
        <p className="text-gray-600">You need admin privileges to access this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Event Management</h1>
          <p className="mt-2 text-gray-600">Create and manage alumni events</p>
        </div>
        <button
          onClick={() => {
            setEditingEvent(null);
            resetForm();
            setShowModal(true);
          }}
          className="btn-primary"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Event
        </button>
      </div>

      {/* Events Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">All Events</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attendees
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-4 w-48"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-4 w-32"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-4 w-24"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-4 w-16"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-6 w-20"></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="skeleton h-8 w-24"></div>
                    </td>
                  </tr>
                ))
              ) : (
                eventsData?.events?.map((event) => (
                  <tr key={event._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{event.title}</div>
                        <div className="text-sm text-gray-500">{event.eventType}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {format(new Date(event.startDate), 'MMM dd, yyyy')}
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(event.startDate), 'h:mm a')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {event.location?.type === 'virtual' ? 'Virtual' : event.location?.city || 'TBA'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {event.attendees?.length || 0}
                        {event.capacity && ` / ${event.capacity}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${
                        event.status === 'published' ? 'badge-success' :
                        event.status === 'draft' ? 'badge-warning' :
                        'badge-error'
                      }`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(event)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(event._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl">
            <div className="modal-header">
              <h3 className="text-lg font-medium text-gray-900">
                {editingEvent ? 'Edit Event' : 'Create New Event'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingEvent(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Basic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="label">Event Title</label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="input"
                        placeholder="Enter event title"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="label">Description</label>
                      <textarea
                        required
                        rows={4}
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="input"
                        placeholder="Enter event description"
                      />
                    </div>
                    
                    <div>
                      <label className="label">Event Type</label>
                      <select
                        value={formData.eventType}
                        onChange={(e) => setFormData({...formData, eventType: e.target.value})}
                        className="input"
                      >
                        <option value="networking">Networking</option>
                        <option value="workshop">Workshop</option>
                        <option value="seminar">Seminar</option>
                        <option value="reunion">Reunion</option>
                        <option value="career_fair">Career Fair</option>
                        <option value="mentorship">Mentorship</option>
                        <option value="fundraising">Fundraising</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="label">Target Audience</label>
                      <select
                        value={formData.targetAudience}
                        onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                        className="input"
                      >
                        <option value="all">All</option>
                        <option value="alumni_only">Alumni Only</option>
                        <option value="students_only">Students Only</option>
                        <option value="faculty_only">Faculty Only</option>
                        <option value="specific_year">Specific Year</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Date & Time</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Start Date & Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        className="input"
                      />
                    </div>
                    
                    <div>
                      <label className="label">End Date & Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        className="input"
                      />
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Location</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="label">Location Type</label>
                      <select
                        value={formData.location.type}
                        onChange={(e) => setFormData({
                          ...formData, 
                          location: {...formData.location, type: e.target.value}
                        })}
                        className="input"
                      >
                        <option value="physical">Physical</option>
                        <option value="virtual">Virtual</option>
                        <option value="hybrid">Hybrid</option>
                      </select>
                    </div>
                    
                    {formData.location.type !== 'virtual' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Address</label>
                          <input
                            type="text"
                            value={formData.location.address}
                            onChange={(e) => setFormData({
                              ...formData, 
                              location: {...formData.location, address: e.target.value}
                            })}
                            className="input"
                            placeholder="Enter address"
                          />
                        </div>
                        
                        <div>
                          <label className="label">City</label>
                          <input
                            type="text"
                            value={formData.location.city}
                            onChange={(e) => setFormData({
                              ...formData, 
                              location: {...formData.location, city: e.target.value}
                            })}
                            className="input"
                            placeholder="Enter city"
                          />
                        </div>
                        
                        <div>
                          <label className="label">State</label>
                          <input
                            type="text"
                            value={formData.location.state}
                            onChange={(e) => setFormData({
                              ...formData, 
                              location: {...formData.location, state: e.target.value}
                            })}
                            className="input"
                            placeholder="Enter state"
                          />
                        </div>
                        
                        <div>
                          <label className="label">Country</label>
                          <input
                            type="text"
                            value={formData.location.country}
                            onChange={(e) => setFormData({
                              ...formData, 
                              location: {...formData.location, country: e.target.value}
                            })}
                            className="input"
                            placeholder="Enter country"
                          />
                        </div>
                      </div>
                    )}
                    
                    {formData.location.type !== 'physical' && (
                      <div>
                        <label className="label">Virtual Link</label>
                        <input
                          type="url"
                          value={formData.location.virtualLink}
                          onChange={(e) => setFormData({
                            ...formData, 
                            location: {...formData.location, virtualLink: e.target.value}
                          })}
                          className="input"
                          placeholder="Enter virtual meeting link"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Registration */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Registration</h4>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="registrationRequired"
                        checked={formData.registrationRequired}
                        onChange={(e) => setFormData({...formData, registrationRequired: e.target.checked})}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="registrationRequired" className="ml-2 text-sm text-gray-700">
                        Registration Required
                      </label>
                    </div>
                    
                    {formData.registrationRequired && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Capacity</label>
                          <input
                            type="number"
                            value={formData.capacity}
                            onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                            className="input"
                            placeholder="Enter capacity"
                            min="1"
                          />
                        </div>
                        
                        <div>
                          <label className="label">Registration Deadline</label>
                          <input
                            type="datetime-local"
                            value={formData.registrationDeadline}
                            onChange={(e) => setFormData({...formData, registrationDeadline: e.target.value})}
                            className="input"
                          />
                        </div>
                        
                        <div>
                          <label className="label">Registration Fee (Amount)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={formData.registrationFee.amount}
                            onChange={(e) => setFormData({
                              ...formData, 
                              registrationFee: {...formData.registrationFee, amount: e.target.value}
                            })}
                            className="input"
                            placeholder="0.00"
                            min="0"
                          />
                        </div>
                        
                        <div>
                          <label className="label">Currency</label>
                          <select
                            value={formData.registrationFee.currency}
                            onChange={(e) => setFormData({
                              ...formData, 
                              registrationFee: {...formData.registrationFee, currency: e.target.value}
                            })}
                            className="input"
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="INR">INR</option>
                          </select>
                        </div>
                        
                        <div className="md:col-span-2">
                          <label className="label">Fee Description</label>
                          <input
                            type="text"
                            value={formData.registrationFee.description}
                            onChange={(e) => setFormData({
                              ...formData, 
                              registrationFee: {...formData.registrationFee, description: e.target.value}
                            })}
                            className="input"
                            placeholder="What's included in the fee?"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="label">Tags</label>
                  <input
                    type="text"
                    onKeyPress={addTag}
                    className="input"
                    placeholder="Press Enter to add tags"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="badge-primary flex items-center">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          className="ml-1 text-blue-600 hover:text-blue-800"
                        >
                          <XMarkIcon className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <label className="label">Requirements</label>
                  <input
                    type="text"
                    onKeyPress={addRequirement}
                    className="input"
                    placeholder="Press Enter to add requirements"
                  />
                  <div className="space-y-1 mt-2">
                    {formData.requirements.map((requirement, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm text-gray-700">{requirement}</span>
                        <button
                          type="button"
                          onClick={() => removeRequirement(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <XMarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
            
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setEditingEvent(null);
                  resetForm();
                }}
                className="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={createEventMutation.isLoading || updateEventMutation.isLoading}
                className="btn-primary"
              >
                {createEventMutation.isLoading || updateEventMutation.isLoading ? (
                  <div className="loading-spinner h-4 w-4 mr-2"></div>
                ) : null}
                {editingEvent ? 'Update Event' : 'Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventManagement;
