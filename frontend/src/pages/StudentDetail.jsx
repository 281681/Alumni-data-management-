import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const StudentDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery(['student', id], async () => {
    const res = await axios.get(`/api/students/${id}`);
    return res.data;
  });

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !data?.student) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-gray-600">
        Failed to load student profile.
      </div>
    );
  }

  const { student } = data;
  const isOwner = user && (user.id === student._id || user._id === student._id);
  const canSeeContact = isOwner || !!user;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card p-6">
        <div className="flex items-center space-x-4">
          <img
            src={student.profilePicture || 'https://via.placeholder.com/80'}
            alt={student.firstName}
            className="h-20 w-20 rounded-full object-cover"
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {student.firstName} {student.lastName}
            </h1>
            {student.alumniProfile?.graduationYear && (
              <p className="text-gray-600">Expected Graduation: {student.alumniProfile.graduationYear}</p>
            )}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Academic</h2>
            <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Department</dt>
                <dd className="col-span-2 text-sm text-gray-900">{student.alumniProfile?.department || '—'}</dd>
              </div>
              <div className="px-4 py-3 grid grid-cols-3 gap-4">
                <dt className="text-sm text-gray-500">Degree</dt>
                <dd className="col-span-2 text-sm text-gray-900">{student.alumniProfile?.degree || '—'}</dd>
              </div>
              {student.alumniProfile?.course && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Course</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.alumniProfile.course}</dd>
                </div>
              )}
              {student.alumniProfile?.admissionYear && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Admission Year</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.alumniProfile.admissionYear}</dd>
                </div>
              )}
              {student.alumniProfile?.graduationYear && (
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Graduation Year</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.alumniProfile.graduationYear}</dd>
                </div>
              )}
            </dl>
            {!student.alumniProfile && (
              <p className="text-xs text-gray-500 mt-2">No academic details added yet.</p>
            )}
            {Array.isArray(student.alumniProfile?.skills) && student.alumniProfile.skills.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {student.alumniProfile.skills.map((skill, idx) => (
                    <span key={idx} className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 capitalize">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Contact</h2>
            {canSeeContact ? (
              <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Email</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.email}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Phone</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.phone || '—'}</dd>
                </div>
                {student.address && (
                  <div className="px-4 py-3 grid grid-cols-3 gap-4">
                    <dt className="text-sm text-gray-500">Location</dt>
                    <dd className="col-span-2 text-sm text-gray-900">{[student.address?.street, student.address?.city, student.address?.state, student.address?.country].filter(Boolean).join(', ')}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-gray-600">Limited. Log in to view full contact details.</p>
            )}
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Personal</h2>
              <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Gender</dt>
                  <dd className="col-span-2 text-sm text-gray-900 capitalize">{student.gender || '—'}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Date of Birth</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '—'}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Account</h2>
              <dl className="divide-y divide-gray-100 bg-gray-50 rounded-lg">
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Role</dt>
                  <dd className="col-span-2 text-sm text-gray-900 capitalize">{student.role}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Verified</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.isVerified ? 'Yes' : 'No'}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Last Login</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.lastLogin ? new Date(student.lastLogin).toLocaleString() : '—'}</dd>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-4">
                  <dt className="text-sm text-gray-500">Member Since</dt>
                  <dd className="col-span-2 text-sm text-gray-900">{student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '—'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
        {student.alumniProfile?.bio && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">About</h2>
            <p className="text-gray-700 whitespace-pre-line leading-relaxed">{student.alumniProfile.bio}</p>
          </div>
        )}
        {Array.isArray(student.alumniProfile?.workExperience) && student.alumniProfile.workExperience.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Work Experience</h2>
            <div className="space-y-3">
              {student.alumniProfile.workExperience.map((we, idx) => (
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
        {Array.isArray(student.alumniProfile?.achievements) && student.alumniProfile.achievements.length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Achievements</h2>
            <div className="space-y-2">
              {student.alumniProfile.achievements.map((a, idx) => (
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
        {student.alumniProfile?.socialLinks && Object.keys(student.alumniProfile.socialLinks).length > 0 && (
          <div className="mt-8 pt-6 border-t">
            <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Social Links</h2>
            <ul className="list-disc list-inside text-blue-600 space-y-1">
              {Object.entries(student.alumniProfile.socialLinks).map(([key, url]) => (
                url ? <li key={key}><a className="link" href={url} target="_blank" rel="noreferrer">{key}</a></li> : null
              ))}
            </ul>
          </div>
        )}
        {(typeof student.alumniProfile?.isAvailableForMentorship === 'boolean' || typeof student.alumniProfile?.isAvailableForHiring === 'boolean') && (
          <div className="mt-8 pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Mentorship</h2>
              <p className="text-gray-700">Available: {student.alumniProfile?.isAvailableForMentorship ? 'Yes' : 'No'}</p>
              {Array.isArray(student.alumniProfile?.mentorshipAreas) && student.alumniProfile.mentorshipAreas.length > 0 && (
                <p className="text-gray-700">Areas: {student.alumniProfile.mentorshipAreas.join(', ')}</p>
              )}
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-500 tracking-wide uppercase mb-3">Hiring</h2>
              <p className="text-gray-700">Open to opportunities: {student.alumniProfile?.isAvailableForHiring ? 'Yes' : 'No'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDetail;
