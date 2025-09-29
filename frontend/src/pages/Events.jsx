import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  MagnifyingGlassIcon, 
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  ClockIcon,
  PlusIcon,
  EyeIcon,
  UserPlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import EventManagement from '../components/EventManagement';

const Events = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [eventType, setEventType] = useState('');
  const [showManagement, setShowManagement] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    eventType: 'workshop',
    date: '',
    startTime: '',
    endTime: '',
    mode: 'physical',
    address: '',
    city: '',
    state: '',
    country: '',
    virtualLink: '',
    capacity: '',
    registrationRequired: true,
    registrationDeadline: '',
    registrationLink: '',
    feeAmount: '',
    feeCurrency: 'USD',
    targetAudience: 'all',
    tags: '',
    posterUrl: '',
    certificateProvided: false,
    speakers: '',
    socialLink: ''
  });

  const createEventMutation = useMutation(
    (payload) => axios.post('/api/events', payload),
    {
      onSuccess: () => {
        toast.success('Event created successfully');
        setShowCreate(false);
        setForm({
          title: '', description: '', eventType: 'workshop', date: '', startTime: '', endTime: '',
          mode: 'physical', address: '', city: '', state: '', country: '', virtualLink: '', capacity: '',
          registrationRequired: true, registrationDeadline: '', registrationLink: '', feeAmount: '', feeCurrency: 'USD',
          targetAudience: 'all', tags: '', posterUrl: '', certificateProvided: false, speakers: '', socialLink: ''
        });
        queryClient.invalidateQueries(['events']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create event');
      }
    }
  );

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    // Build backend payload
    const startDate = form.date && form.startTime ? new Date(`${form.date}T${form.startTime}:00`) : null;
    const endDate = form.date && form.endTime ? new Date(`${form.date}T${form.endTime}:00`) : null;

    const payload = {
      title: form.title,
      description: form.description,
      eventType: form.eventType,
      startDate,
      endDate,
      location: {
        type: form.mode,
        address: form.address || undefined,
        city: form.city || undefined,
        state: form.state || undefined,
        country: form.country || undefined,
        virtualLink: form.virtualLink || undefined
      },
      capacity: form.capacity ? Number(form.capacity) : undefined,
      registrationRequired: !!form.registrationRequired,
      registrationDeadline: form.registrationDeadline ? new Date(`${form.registrationDeadline}T23:59:59`) : undefined,
      registrationFee: {
        amount: form.feeAmount ? Number(form.feeAmount) : 0,
        currency: form.feeCurrency || 'USD'
      },
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      targetAudience: form.targetAudience,
      requirements: form.certificateProvided ? ['Certificate provided'] : [],
      resources: [
        ...(form.registrationLink ? [{ title: 'Registration', url: form.registrationLink, type: 'link' }] : []),
        ...(form.socialLink ? [{ title: 'More info', url: form.socialLink, type: 'link' }] : [])
      ],
      images: form.posterUrl ? [{ url: form.posterUrl, isPrimary: true }] : [],
    };

    // speaker names can be added as tags or appended to description
    if (form.speakers) {
      payload.tags = [...(payload.tags || []), ...form.speakers.split(',').map(s => s.trim()).filter(Boolean)];
    }

    createEventMutation.mutate(payload);
  };

  // Open create modal via query param ?create=1
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1' && (user?.role === 'admin' || user?.role === 'alumni')) {
      setShowCreate(true);
      // Clean the URL after opening
      params.delete('create');
      navigate({ pathname: '/events', search: params.toString() ? `?${params.toString()}` : '' }, { replace: true });
    }
  }, [location.search, user, navigate]);

  const { data: eventsData, isLoading } = useQuery(
    ['events', searchTerm, eventType],
    () => axios.get('/api/events', {
      params: {
        search: searchTerm,
        eventType: eventType || undefined
      }
    }),
    {
      select: (response) => response.data
    }
  );

  // Register for event mutation
  const registerMutation = useMutation(
    (eventId) => axios.post(`/api/events/${eventId}/register`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['events', searchTerm, eventType]);
        toast.success('Successfully registered for the event!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to register for event');
      }
    }
  );

  const handleRegister = (eventId) => {
    registerMutation.mutate(eventId);
  };

  if (showManagement && user?.role === 'admin') {
    return <EventManagement onBack={() => setShowManagement(false)} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events</h1>
          <p className="mt-2 text-gray-600">
            Discover and join alumni events, workshops, and networking opportunities
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {(user?.role === 'admin' || user?.role === 'alumni') && (
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Event
            </button>
          )}
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowManagement(true)}
              className="btn-outline"
            >
              Manage Events
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="input"
          >
            <option value="">All Event Types</option>
            <option value="networking">Networking</option>
            <option value="workshop">Workshop</option>
            <option value="seminar">Seminar</option>
            <option value="reunion">Reunion</option>
            <option value="career_fair">Career Fair</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6">
              <div className="skeleton h-4 w-3/4 mb-4"></div>
              <div className="skeleton h-3 w-full mb-2"></div>
              <div className="skeleton h-3 w-2/3 mb-4"></div>
              <div className="skeleton h-8 w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventsData?.events?.map((event) => (
            <div key={event._id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {event.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3">
                  {event.description}
                </p>
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <CalendarDaysIcon className="h-4 w-4 mr-2" />
                  {format(new Date(event.startDate), 'MMM dd, yyyy')}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  {format(new Date(event.startDate), 'h:mm a')} - {format(new Date(event.endDate), 'h:mm a')}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPinIcon className="h-4 w-4 mr-2" />
                  {event.location?.type === 'virtual' ? 'Virtual Event' : event.location?.address || 'TBA'}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <UserGroupIcon className="h-4 w-4 mr-2" />
                  {event.attendees?.length || 0} attendees
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="badge-primary">
                  {event.eventType?.replace('_', ' ')}
                </span>
                <div className="flex space-x-2">
                  <Link to={`/events/${event._id}`} className="btn-outline btn-sm">
                    <EyeIcon className="h-4 w-4 mr-1" />
                    View
                  </Link>
                  {user && event.isRegistrationOpen && (
                    <button 
                      onClick={() => handleRegister(event._id)}
                      disabled={registerMutation.isLoading}
                      className="btn-primary btn-sm"
                    >
                      <UserPlusIcon className="h-4 w-4 mr-1" />
                      Register
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white w-full max-w-3xl mx-4 rounded-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-xl font-semibold">Create New Event</h2>
              <button className="p-2 hover:bg-gray-100 rounded" onClick={() => setShowCreate(false)}>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Event Title</label>
                  <input className="input" required value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} />
                </div>
                <div>
                  <label className="label">Event Type</label>
                  <select className="input" value={form.eventType} onChange={(e)=>setForm({...form, eventType:e.target.value})}>
                    <option value="workshop">Workshop</option>
                    <option value="mentorship">Mentorship</option>
                    <option value="seminar">Seminar</option>
                    <option value="networking">Networking</option>
                    <option value="career_fair">Career Fair</option>
                    <option value="reunion">Reunion</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Event Description</label>
                  <textarea className="input min-h-[100px]" required value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} />
                </div>
                <div>
                  <label className="label">Event Date</label>
                  <input type="date" className="input" required value={form.date} onChange={(e)=>setForm({...form, date:e.target.value})} />
                </div>
                <div>
                  <label className="label">Start Time</label>
                  <input type="time" className="input" required value={form.startTime} onChange={(e)=>setForm({...form, startTime:e.target.value})} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input" required value={form.endTime} onChange={(e)=>setForm({...form, endTime:e.target.value})} />
                </div>
                <div>
                  <label className="label">Event Mode</label>
                  <select className="input" value={form.mode} onChange={(e)=>setForm({...form, mode:e.target.value})}>
                    <option value="physical">Offline</option>
                    <option value="virtual">Online</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                {form.mode !== 'virtual' && (
                  <>
                    <div className="md:col-span-2">
                      <label className="label">Venue / Address</label>
                      <input className="input" value={form.address} onChange={(e)=>setForm({...form, address:e.target.value})} />
                    </div>
                    <div>
                      <label className="label">City</label>
                      <input className="input" value={form.city} onChange={(e)=>setForm({...form, city:e.target.value})} />
                    </div>
                    <div>
                      <label className="label">State</label>
                      <input className="input" value={form.state} onChange={(e)=>setForm({...form, state:e.target.value})} />
                    </div>
                    <div>
                      <label className="label">Country</label>
                      <input className="input" value={form.country} onChange={(e)=>setForm({...form, country:e.target.value})} />
                    </div>
                  </>
                )}
                {form.mode !== 'physical' && (
                  <div className="md:col-span-2">
                    <label className="label">Virtual Meeting Link</label>
                    <input className="input" value={form.virtualLink} onChange={(e)=>setForm({...form, virtualLink:e.target.value})} />
                  </div>
                )}
                <div>
                  <label className="label">Maximum Capacity</label>
                  <input type="number" className="input" min="1" value={form.capacity} onChange={(e)=>setForm({...form, capacity:e.target.value})} />
                </div>
                <div>
                  <label className="label">Registration Required</label>
                  <select className="input" value={form.registrationRequired ? 'yes' : 'no'} onChange={(e)=>setForm({...form, registrationRequired: e.target.value === 'yes'})}>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </div>
                <div>
                  <label className="label">Registration Deadline</label>
                  <input type="date" className="input" value={form.registrationDeadline} onChange={(e)=>setForm({...form, registrationDeadline:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Registration Link</label>
                  <input className="input" value={form.registrationLink} onChange={(e)=>setForm({...form, registrationLink:e.target.value})} />
                </div>
                <div>
                  <label className="label">Event Fee Amount</label>
                  <input type="number" className="input" min="0" value={form.feeAmount} onChange={(e)=>setForm({...form, feeAmount:e.target.value})} />
                </div>
                <div>
                  <label className="label">Currency</label>
                  <select className="input" value={form.feeCurrency} onChange={(e)=>setForm({...form, feeCurrency:e.target.value})}>
                    <option value="USD">USD</option>
                    <option value="INR">INR</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div>
                  <label className="label">Target Audience</label>
                  <select className="input" value={form.targetAudience} onChange={(e)=>setForm({...form, targetAudience:e.target.value})}>
                    <option value="all">All</option>
                    <option value="alumni_only">Alumni Only</option>
                    <option value="students_only">Students Only</option>
                    <option value="faculty_only">Faculty Only</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Tags / Topics (comma separated)</label>
                  <input className="input" value={form.tags} onChange={(e)=>setForm({...form, tags:e.target.value})} />
                </div>
                <div>
                  <label className="label">Event Poster URL</label>
                  <input className="input" value={form.posterUrl} onChange={(e)=>setForm({...form, posterUrl:e.target.value})} />
                </div>
                <div>
                  <label className="label">Certificate Provided</label>
                  <select className="input" value={form.certificateProvided ? 'yes' : 'no'} onChange={(e)=>setForm({...form, certificateProvided: e.target.value === 'yes'})}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Speaker Name(s) (comma separated)</label>
                  <input className="input" value={form.speakers} onChange={(e)=>setForm({...form, speakers:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Social Media / Website Link</label>
                  <input className="input" value={form.socialLink} onChange={(e)=>setForm({...form, socialLink:e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" className="btn-outline" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={createEventMutation.isLoading}>
                  {createEventMutation.isLoading ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
