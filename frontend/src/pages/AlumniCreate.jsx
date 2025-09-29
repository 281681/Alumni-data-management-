import React from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useQueryClient } from 'react-query';
import toast from 'react-hot-toast';

const AlumniCreate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const queryClient = useQueryClient();

  const onSubmit = async (values) => {
    try {
      const res = await axios.post('/api/alumni', {
        studentId: values.studentId,
        graduationYear: Number(values.graduationYear),
        degree: values.degree,
        department: values.department,
        specialization: values.specialization || '',
        currentJobTitle: values.currentJobTitle || '',
        currentCompany: values.currentCompany || '',
        industry: values.industry || '',
        skills: values.skills ? values.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
        bio: values.bio || '',
        isAvailableForMentorship: values.isAvailableForMentorship || false,
        isAvailableForHiring: values.isAvailableForHiring || false
      });
      const created = res.data.alumni;
      // Invalidate all alumni queries so new profile appears
      queryClient.invalidateQueries({ queryKey: ['alumni'] });
      toast.success('Alumni profile created successfully!');
      navigate(`/alumni/${created._id}`);
    } catch (e) {
      const errorMessage = e.response?.data?.message || 'Failed to create alumni profile';
      toast.error(errorMessage);
      console.error('Alumni creation error:', e);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create Alumni Profile</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div>
          <label className="label">Student ID</label>
          <input className="input" {...register('studentId', { required: 'Student ID is required' })} placeholder="e.g. STU123" />
          {errors.studentId && <p className="text-error-600 text-sm mt-1">{errors.studentId.message}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Graduation Year</label>
            <input className="input" type="number" {...register('graduationYear', { required: 'Graduation year is required' })} placeholder="2020" />
            {errors.graduationYear && <p className="text-error-600 text-sm mt-1">{errors.graduationYear.message}</p>}
          </div>
          <div>
            <label className="label">Degree</label>
            <select className="input" {...register('degree', { required: 'Degree is required' })}>
              <option value="">Select</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
              <option value="Diploma">Diploma</option>
              <option value="Certificate">Certificate</option>
            </select>
            {errors.degree && <p className="text-error-600 text-sm mt-1">{errors.degree.message}</p>}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Department</label>
            <input className="input" {...register('department', { required: 'Department is required' })} placeholder="Computer Science" />
            {errors.department && <p className="text-error-600 text-sm mt-1">{errors.department.message}</p>}
          </div>
          <div>
            <label className="label">Specialization</label>
            <input className="input" {...register('specialization')} placeholder="Software Engineering" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Current Job Title</label>
            <input className="input" {...register('currentJobTitle')} placeholder="Senior Engineer" />
          </div>
          <div>
            <label className="label">Current Company</label>
            <input className="input" {...register('currentCompany')} placeholder="Acme Corp" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Industry</label>
            <input className="input" {...register('industry')} placeholder="Technology" />
          </div>
          <div>
            <label className="label">Skills (comma separated)</label>
            <input className="input" {...register('skills')} placeholder="React, Node.js, AWS" />
          </div>
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input" rows={4} {...register('bio')} placeholder="Tell others about yourself..." />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="inline-flex items-center space-x-2">
            <input type="checkbox" {...register('isAvailableForMentorship')} />
            <span>Available for Mentorship</span>
          </label>
          <label className="inline-flex items-center space-x-2">
            <input type="checkbox" {...register('isAvailableForHiring')} />
            <span>Available for Hiring</span>
          </label>
        </div>
        <div className="pt-2">
          <button className="btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AlumniCreate;
