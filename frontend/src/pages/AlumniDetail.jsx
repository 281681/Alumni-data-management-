import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const AlumniDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery(['alumni', id], async () => {
    const res = await axios.get(`/api/alumni/${id}`);
    return res.data;
  });

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !data?.alumni) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-gray-600">
        Failed to load alumni profile.
      </div>
    );
  }

  const { alumni } = data;
  const isOwner = user && (user.id === alumni.user?._id || user._id === alumni.user?._id);
  const canSeeContact = isOwner || !!user;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          <img
            src={alumni.user?.profilePicture || 'https://via.placeholder.com/80'}
            alt={alumni.user?.firstName}
            className="h-20 w-20 rounded-full object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {alumni.user?.firstName} {alumni.user?.lastName}
            </h1>
            <p className="text-gray-600">Class of {alumni.graduationYear}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Professional</h2>
            <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Role</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.currentJobTitle || '—'} {alumni.currentCompany ? `at ${alumni.currentCompany}` : ''}</dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Industry</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.industry || '—'}</dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Department</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.department || '—'}</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Contact</h2>
            {canSeeContact ? (
              <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Email</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{alumni.user?.email}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Phone</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{alumni.user?.phone || '—'}</dd>
                </div>
                {alumni.user?.address && (
                  <div className="px-4 py-3 grid grid-cols-3 gap-4">
                    <dt className="text-sm text-gray-500">Location</dt>
                    <dd className="col-span-2 text-sm text-gray-900">{[alumni.user.address?.street, alumni.user.address?.city, alumni.user.address?.state, alumni.user.address?.country].filter(Boolean).join(', ')}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-gray-600">Limited. Log in to view full contact details.</p>
            )}
          </div>
        </div>
        <div className="mt-8 pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Academic</h2>
            <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Student ID</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.studentId || '—'}</dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Degree</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.degree || '—'}</dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Department</dt>
                <dd className="col-span-2 text-sm text-gray-900">{alumni.department || '—'}</dd>
              </div>
              {alumni.specialization && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Specialization</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{alumni.specialization}</dd>
                </div>
              )}
              {alumni.graduationYear && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Graduation Year</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{alumni.graduationYear}</dd>
                </div>
              )}
              {alumni.admissionYear && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Admission Year</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{alumni.admissionYear}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        {alumni.bio && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">About</h2>
            <p className="text-gray-700 whitespace-pre-line leading-relaxed">{alumni.bio}</p>
          </div>
        )}
        {Array.isArray(alumni.skills) && alumni.skills.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {alumni.skills.map((skill, idx) => (
                <span key={idx} className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 capitalize">{skill}</span>
              ))}
            </div>
          </div>
        )}
        {Array.isArray(alumni.workExperience) && alumni.workExperience.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Work Experience</h2>
            <div className="space-y-3">
              {alumni.workExperience.map((we, idx) => (
                <div key={idx} className="bg-gray-50 rounded p-3">
                  <p className="text-gray-900 font-medium">
                    {we.position || we.title || 'Role'}{we.company ? ` @ ${we.company}` : ''}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {we.startDate ? new Date(we.startDate).toLocaleDateString() : ''}
                    {we.endDate || we.current ? ' - ' : ''}
                    {we.current ? 'Present' : (we.endDate ? new Date(we.endDate).toLocaleDateString() : '')}
                  </p>
                  {we.description && <p className="text-gray-700 mt-1 whitespace-pre-line">{we.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
        {Array.isArray(alumni.achievements) && alumni.achievements.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Achievements</h2>
            <div className="space-y-2">
              {alumni.achievements.map((a, idx) => (
                <div key={idx} className="flex items-start justify-between bg-gray-50 rounded p-3">
                  <div>
                    <p className="text-gray-900 font-medium">{a.title || 'Achievement'}</p>
                    {a.description && <p className="text-gray-700 text-sm mt-0.5">{a.description}</p>}
                    {a.category && <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-700 mt-1">{a.category}</span>}
                  </div>
                  <div className="text-gray-600 text-sm ml-4">
                    {a.date ? new Date(a.date).toLocaleDateString() : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {alumni.socialLinks && Object.keys(alumni.socialLinks).length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Social Links</h2>
            <ul className="list-disc list-inside text-blue-600 space-y-1">
              {Object.entries(alumni.socialLinks).map(([key, url]) => (
                url ? <li key={key}><a className="link" href={url} target="_blank" rel="noreferrer">{key}</a></li> : null
              ))}
            </ul>
          </div>
        )}
        {(typeof alumni.isAvailableForMentorship === 'boolean' || typeof alumni.isAvailableForHiring === 'boolean') && (
          <div className="mt-8 pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Mentorship</h2>
              <p className="text-gray-700">Available: {alumni.isAvailableForMentorship ? 'Yes' : 'No'}</p>
              {Array.isArray(alumni.mentorshipAreas) && alumni.mentorshipAreas.length > 0 && (
                <p className="text-gray-700">Areas: {alumni.mentorshipAreas.join(', ')}</p>
              )}
          </div>
          <div>
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Hiring</h2>
              <p className="text-gray-700">Open to opportunities: {alumni.isAvailableForHiring ? 'Yes' : 'No'}</p>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default AlumniDetail;
