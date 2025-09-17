import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  MagnifyingGlassIcon, 
  UserCircleIcon,
  MapPinIcon,
  AcademicCapIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

const Students = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    graduationYear: '',
    department: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20); // Show 20 students per page

  const { data: studentsData, isLoading } = useQuery(
    ['students', searchTerm, filters, currentPage],
    () => axios.get('/api/students', {
      params: {
        search: searchTerm,
        page: currentPage,
        limit: limit,
        ...filters
      }
    }),
    {
      select: (response) => response.data
    }
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Current Students</h1>
        <p className="mt-2 text-gray-600">
          Connect with current students from your institution
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search students by name, email..."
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
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
            <option value="2028">2028</option>
            <option value="2029">2029</option>
            <option value="2030">2030</option>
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
            <option value="Mathematics">Mathematics</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Biology">Biology</option>
            <option value="Psychology">Psychology</option>
            <option value="Economics">Economics</option>
          </select>
        </div>
        
        {/* Clear Filters Button */}
        {(searchTerm || filters.graduationYear || filters.department) && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setFilters({
                  graduationYear: '',
                  department: ''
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

      {/* Students Grid */}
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
          {studentsData?.students?.map((student) => (
            <div key={student._id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-4 mb-4">
                <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
                  {student.profilePicture ? (
                    <img
                      src={student.profilePicture}
                      alt={student.firstName}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircleIcon className="h-8 w-8 text-primary-600" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {student.firstName} {student.lastName}
                  </h3>
                  <p className="text-sm text-gray-600">Current Student</p>
                </div>
              </div>
              
              <div className="space-y-2">
                {student.alumniProfile?.graduationYear && (
                  <div className="flex items-center text-sm text-gray-600">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Expected Graduation: {student.alumniProfile.graduationYear}
                  </div>
                )}
                {student.alumniProfile?.department && (
                  <div className="flex items-center text-sm text-gray-600">
                    <AcademicCapIcon className="h-4 w-4 mr-2" />
                    {student.alumniProfile.department}
                  </div>
                )}
                {student.alumniProfile?.degree && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPinIcon className="h-4 w-4 mr-2" />
                    {student.alumniProfile.degree}
                  </div>
                )}
              </div>
              
              <div className="mt-4">
                <button className="btn-primary w-full" onClick={() => navigate(`/students/${student._id}`)}>
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Students Message */}
      {!isLoading && studentsData?.students?.length === 0 && (
        <div className="text-center py-12">
          <UserCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No students found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || filters.graduationYear || filters.department
              ? 'Try adjusting your search or filters.'
              : 'No students are currently registered.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {studentsData && studentsData.totalPages > 1 && (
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
              {Array.from({ length: Math.min(5, studentsData.totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(
                  studentsData.totalPages - 4,
                  currentPage - 2
                )) + i;
                
                if (pageNum > studentsData.totalPages) return null;
                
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
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, studentsData.totalPages))}
              disabled={currentPage === studentsData.totalPages}
              className="btn-outline btn-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Results Info */}
      {studentsData && (
        <div className="mt-4 text-center text-sm text-gray-600">
          Showing {studentsData.count} of {studentsData.total} students
          {studentsData.totalPages > 1 && ` (Page ${currentPage} of ${studentsData.totalPages})`}
        </div>
      )}
    </div>
  );
};

export default Students;
