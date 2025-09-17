import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';

const StudentDetail = () => {
  const { id } = useParams();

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
            <h2 className="font-semibold text-gray-900 mb-2">Academic</h2>
            <p className="text-gray-700">Department: {student.alumniProfile?.department || '—'}</p>
            <p className="text-gray-700">Degree: {student.alumniProfile?.degree || '—'}</p>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 mb-2">Contact</h2>
            <p className="text-gray-700">Email: {student.email}</p>
            <p className="text-gray-700">Phone: {student.phone || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetail;
