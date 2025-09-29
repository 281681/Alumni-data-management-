import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { CalendarDaysIcon, ClockIcon, MapPinIcon, UserGroupIcon, PencilSquareIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery(
    ['event', id],
    () => axios.get(`/api/events/${id}`),
    { select: (res) => res.data }
  );

  const [showEdit, setShowEdit] = React.useState(false);
  const [form, setForm] = React.useState({
    title: '', description: '', eventType: 'workshop', date: '', startTime: '', endTime: '',
    mode: 'physical', address: '', city: '', state: '', country: '', virtualLink: '', capacity: '',
    registrationRequired: true, registrationDeadline: ''
  });

  // Only the creator (organizer) should see edit/delete
  const canManage = !!(user && data?.event?.organizer && (user.id === data.event.organizer._id || user._id === data.event.organizer._id));

  React.useEffect(() => {
    if (showEdit && data?.event) {
      const e = data.event;
      setForm({
        title: e.title || '',
        description: e.description || '',
        eventType: e.eventType || 'workshop',
        date: e.startDate ? e.startDate.slice(0,10) : '',
        startTime: e.startDate ? new Date(e.startDate).toISOString().slice(11,16) : '',
        endTime: e.endDate ? new Date(e.endDate).toISOString().slice(11,16) : '',
        mode: e.location?.type || 'physical',
        address: e.location?.address || '',
        city: e.location?.city || '',
        state: e.location?.state || '',
        country: e.location?.country || '',
        virtualLink: e.location?.virtualLink || '',
        capacity: e.capacity || '',
        registrationRequired: e.registrationRequired ?? true,
        registrationDeadline: e.registrationDeadline ? e.registrationDeadline.slice(0,10) : ''
      });
    }
  }, [showEdit, data]);

  const updateMutation = useMutation(
    (payload) => axios.put(`/api/events/${id}`, payload),
    {
      onSuccess: () => {
        setShowEdit(false);
        queryClient.invalidateQueries(['event', id]);
        queryClient.invalidateQueries(['events']);
        toast.success('Event updated successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update event');
      }
    }
  );

  const deleteMutation = useMutation(
    () => axios.delete(`/api/events/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['events']);
        toast.success('Event deleted successfully');
        navigate('/events');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete event');
      }
    }
  );

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const startDate = form.date && form.startTime ? new Date(`${form.date}T${form.startTime}:00`) : undefined;
    const endDate = form.date && form.endTime ? new Date(`${form.date}T${form.endTime}:00`) : undefined;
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
      registrationDeadline: form.registrationDeadline ? new Date(`${form.registrationDeadline}T23:59:59`) : undefined
    };
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6">
          <div className="skeleton h-6 w-2/3 mb-4" />
          <div className="skeleton h-4 w-1/2 mb-2" />
          <div className="skeleton h-4 w-1/3 mb-6" />
          <div className="skeleton h-32 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !data?.event) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6 text-red-600">Failed to load event.</div>
      </div>
    );
  }

  const event = data.event;

  return (
    <>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex items-start justify-between">
        <h1 className="text-4xl font-bold text-gray-900">{event.title}</h1>
        {canManage && (
          <div className="flex items-center space-x-2">
            <button className="btn-outline" onClick={() => setShowEdit(true)} disabled={deleteMutation.isLoading}>
              <PencilSquareIcon className="h-4 w-4 mr-1" /> Edit
            </button>
            <button
              className="btn-danger"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this event?')) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isLoading}
            >
              <TrashIcon className="h-4 w-4 mr-1" /> Delete
            </button>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-6 text-gray-600">
          <div className="flex items-center text-base">
            <CalendarDaysIcon className="h-5 w-5 mr-2" />
            <span>{format(new Date(event.startDate), 'EEEE, MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center text-base">
            <ClockIcon className="h-5 w-5 mr-2" />
            <span>{format(new Date(event.startDate), 'h:mm a')} - {format(new Date(event.endDate), 'h:mm a')}</span>
          </div>
          <div className="flex items-center text-base">
            <MapPinIcon className="h-5 w-5 mr-2" />
            <span>{event.location?.type === 'virtual' ? 'Virtual' : event.location?.address || 'TBA'}</span>
          </div>
          <div className="flex items-center text-base">
            <UserGroupIcon className="h-5 w-5 mr-2" />
            <span>{event.attendees?.length || 0} attendees</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="card p-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">About</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{event.description}</p>
          </div>
          {event.resources?.length > 0 && (
            <div className="card p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Resources</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-1">
                {event.resources.map((r, i) => (
                  <li key={i}><a className="link" href={r.url} target="_blank" rel="noreferrer">{r.title || r.url}</a></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="badge-primary capitalize">{event.eventType?.replace('_',' ') || 'event'}</span>
              {typeof event.availableSpots === 'number' && (
                <span className="text-sm text-gray-600">{event.availableSpots} spots left</span>
              )}
            </div>
            <div className="text-sm text-gray-700">
              <p><span className="text-gray-500">Mode:</span> {event.location?.type}</p>
              {event.location?.city && <p><span className="text-gray-500">City:</span> {event.location.city}</p>}
              {event.location?.country && <p><span className="text-gray-500">Country:</span> {event.location.country}</p>}
              {event.registrationRequired !== undefined && (
                <p><span className="text-gray-500">Registration:</span> {event.registrationRequired ? 'Required' : 'Not required'}</p>
              )}
              {event.registrationDeadline && (
                <p><span className="text-gray-500">Deadline:</span> {format(new Date(event.registrationDeadline), 'MMM dd, yyyy')}</p>
              )}
              {event.registrationFee?.amount > 0 && (
                <p><span className="text-gray-500">Fee:</span> {event.registrationFee.currency} {event.registrationFee.amount}</p>
              )}
            </div>
          </div>
          {event.organizer && (
            <div className="card p-6">
              <p className="text-sm text-gray-500">Organizer</p>
              <p className="text-gray-900 font-medium">{event.organizer.firstName} {event.organizer.lastName}</p>
              {event.organizer.email && <p className="text-sm text-gray-600">{event.organizer.email}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
    {showEdit && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setShowEdit(false)} />
        <div className="relative bg-white w-full max-w-3xl mx-4 rounded-lg shadow-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Edit Event</h2>
            <button className="p-2 hover:bg-gray-100 rounded" onClick={() => setShowEdit(false)}>
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleEditSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Title</label>
                <input className="input" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} />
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
                <label className="label">Description</label>
                <textarea className="input min-h-[120px]" value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} />
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={form.date} onChange={(e)=>setForm({...form, date:e.target.value})} />
              </div>
              <div>
                <label className="label">Start Time</label>
                <input type="time" className="input" value={form.startTime} onChange={(e)=>setForm({...form, startTime:e.target.value})} />
              </div>
              <div>
                <label className="label">End Time</label>
                <input type="time" className="input" value={form.endTime} onChange={(e)=>setForm({...form, endTime:e.target.value})} />
              </div>
              <div>
                <label className="label">Mode</label>
                <select className="input" value={form.mode} onChange={(e)=>setForm({...form, mode:e.target.value})}>
                  <option value="physical">Offline</option>
                  <option value="virtual">Online</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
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
              <div className="md:col-span-2">
                <label className="label">Virtual Link</label>
                <input className="input" value={form.virtualLink} onChange={(e)=>setForm({...form, virtualLink:e.target.value})} />
              </div>
              <div>
                <label className="label">Capacity</label>
                <input type="number" className="input" value={form.capacity} onChange={(e)=>setForm({...form, capacity:e.target.value})} />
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
            </div>
            <div className="flex justify-end space-x-3">
              <button type="button" className="btn-outline" onClick={() => setShowEdit(false)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={updateMutation.isLoading}>
                {updateMutation.isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </>
  );
};

export default EventDetail;


