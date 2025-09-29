import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon,
  UserCircleIcon,
  MapPinIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';

const Alumni = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [filters, setFilters] = useState({
    graduationYear: '',
    department: '',
    industry: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20); // Show 20 alumni per page

  const { data: alumniData, isLoading, refetch } = useQuery(
    ['alumni', searchTerm, filters, currentPage],
    () => axios.get('/api/alumni', {
      params: {
        search: searchTerm,
        page: currentPage,
        limit: limit,
        ...filters
      }
    }),
    {
      select: (response) => response.data,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Alumni Directory</h1>
        <div className="flex items-center space-x-3">
          {isAuthenticated && user?.role === 'alumni' && (
            <button className="btn-primary" onClick={() => navigate('/alumni/create')}>
              Create My Alumni Profile
            </button>
          )}
        </div>
      </div>
      <p className="-mt-6 mb-6 text-gray-600">Connect with fellow alumni from your institution</p>

      {/* Search and Filters */}
      <div className="card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search alumni by name, company, skills..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to first page when search changes
                }}
                className="input pl-10"
              />
            </div>
          </div>
          <select
            value={filters.graduationYear}
            onChange={(e) => {
              setFilters({...filters, graduationYear: e.target.value});
              setCurrentPage(1); // Reset to first page when filter changes
            }}
            className="input"
          >
            <option value="">All Years</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
            <option value="2020">2020</option>
            <option value="2019">2019</option>
            <option value="2018">2018</option>
            <option value="2017">2017</option>
            <option value="2016">2016</option>
            <option value="2015">2015</option>
            <option value="2014">2014</option>
            <option value="2013">2013</option>
          </select>
          <select
            value={filters.department}
            onChange={(e) => {
              setFilters({...filters, department: e.target.value});
              setCurrentPage(1); // Reset to first page when filter changes
            }}
            className="input"
          >
            <option value="">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Business Administration">Business Administration</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Data Science">Data Science</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
          </select>
        </div>
        
        {/* Clear Filters Button */}
        {(searchTerm || filters.graduationYear || filters.department || filters.industry) && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilters({
                  graduationYear: '',
                  department: '',
                  industry: ''
                });
                setCurrentPage(1);
              }}
              className="btn-outline btn-sm"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Alumni Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6">
              <div className="skeleton h-16 w-16 rounded-full mb-4"></div>
              <div className="skeleton h-4 w-3/4 mb-2"></div>
              <div className="skeleton h-3 w-1/2 mb-2"></div>
              <div className="skeleton h-3 w-2/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {alumniData?.alumni?.map((alumni) => (
            <div key={alumni._id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-4 mb-4">
                <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
                  {alumni.user?.profilePicture ? (
                    <img
                      src={alumni.user.profilePicture}
                      alt={alumni.user.firstName}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="h-8 w-8 text-primary-600" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {alumni.user?.firstName} {alumni.user?.lastName}
                  </h3>
                  <p className="text-sm text-gray-600">Class of {alumni.graduationYear}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                {alumni.currentJobTitle && (
                  <div className="flex items-center text-sm text-gray-600">
                    <BriefcaseIcon className="h-4 w-4 mr-2" />
                    {alumni.currentJobTitle} at {alumni.currentCompany}
                  </div>
                )}
                {alumni.department && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPinIcon className="h-4 w-4 mr-2" />
                    {alumni.department}
                  </div>
                )}
              </div>
              
              <div className="mt-4">
                <button className="btn-primary w-full" onClick={() => navigate(`/alumni/${alumni._id}`)}>
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {alumniData && alumniData.totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, alumniData.totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(
                  alumniData.totalPages - 4,
                  currentPage - 2
                )) + i;
                
                if (pageNum > alumniData.totalPages) return null;
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`btn-sm ${
                      currentPage === pageNum 
                        ? 'btn-primary' 
                        : 'btn-outline'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, alumniData.totalPages))}
              disabled={currentPage === alumniData.totalPages}
              className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Results Info */}
      {alumniData && (
        <div className="mt-4 text-center text-sm text-gray-600">
          Showing {alumniData.count} of {alumniData.total} alumni
          {alumniData.totalPages > 1 && ` (Page ${currentPage} of ${alumniData.totalPages})`}
        </div>
      )}
    </div>
  );
};

export default Alumni;
