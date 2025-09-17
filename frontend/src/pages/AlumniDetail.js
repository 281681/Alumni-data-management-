import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';

const AlumniDetail = () => {
  const { id } = useParams();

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
            <h2 className="font-semibold text-gray-900 mb-2">Professional</h2>
            <p className="text-gray-700">{alumni.currentJobTitle} {alumni.currentCompany ? `at ${alumni.currentCompany}` : ''}</p>
            <p className="text-gray-700">Industry: {alumni.industry || '—'}</p>
            <p className="text-gray-700">Department: {alumni.department || '—'}</p>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 mb-2">Contact</h2>
            <p className="text-gray-700">Email: {alumni.user?.email}</p>
            <p className="text-gray-700">Phone: {alumni.user?.phone || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlumniDetail;
