import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  MagnifyingGlassIcon, 
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  ClockIcon,
  PlusIcon,
  EyeIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import EventManagement from '../components/EventManagement';

const Events = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [eventType, setEventType] = useState('');
  const [showManagement, setShowManagement] = useState(false);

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
        {user?.role === 'admin' && (
          <button
            onClick={() => setShowManagement(true)}
            className="btn-primary"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Manage Events
          </button>
        )}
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
                  <button className="btn-outline btn-sm">
                    <EyeIcon className="h-4 w-4 mr-1" />
                    View
                  </button>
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
    </div>
  );
};

export default Events;
