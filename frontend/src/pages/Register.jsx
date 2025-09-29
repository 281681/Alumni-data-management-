import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useQueryClient } from 'react-query';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '../components/LoadingSpinner';
import axios from 'axios';

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    const { confirmPassword, role, ...rest } = data;
    const baseUser = {
      firstName: rest.firstName,
      lastName: rest.lastName,
      email: rest.email,
      password: rest.password,
      role,
      phone: rest.phone || undefined,
      dateOfBirth: rest.dateOfBirth || undefined,
      gender: rest.gender || undefined,
    };

    const result = await registerUser(baseUser);
    if (!result.success) return;

    try {
      // Optionally update address info post registration
      const addressPayload = (rest.currentCity || rest.currentCountry) ? {
        address: {
          city: rest.currentCity || undefined,
          country: rest.currentCountry || undefined,
        }
      } : null;
      if (addressPayload) {
        await axios.put('/api/auth/profile', addressPayload);
      }

      if (role === 'alumni') {
        // Create alumni profile
        const alumniPayload = {
          studentId: rest.enrollmentNumber,
          graduationYear: parseInt(rest.graduationYear, 10),
          degree: rest.degreeLevel || 'Bachelor',
          department: rest.department,
          specialization: rest.specialization || undefined,
          currentJobTitle: rest.professionalTitle || undefined,
          currentCompany: rest.currentCompany || undefined,
          socialLinks: {
            linkedin: rest.linkedin || undefined,
            website: rest.website || undefined
          }
        };
        await axios.post('/api/alumni', alumniPayload);
        // Invalidate alumni queries so new profile appears
        queryClient.invalidateQueries({ queryKey: ['alumni'] });
      }

      navigate(role === 'alumni' ? '/alumni' : '/students');
    } catch (e) {
      // Silent fail will be surfaced by toasts from axios interceptors if any
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              sign in to your existing account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="label">
                  First Name
                </label>
                <input
                  {...register('firstName', {
                    required: 'First name is required',
                    minLength: {
                      value: 2,
                      message: 'First name must be at least 2 characters',
                    },
                  })}
                  type="text"
                  autoComplete="given-name"
                  className={`input ${errors.firstName ? 'input-error' : ''}`}
                  placeholder="First name"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-error-600">{errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="lastName" className="label">
                  Last Name
                </label>
                <input
                  {...register('lastName', {
                    required: 'Last name is required',
                    minLength: {
                      value: 2,
                      message: 'Last name must be at least 2 characters',
                    },
                  })}
                  type="text"
                  autoComplete="family-name"
                  className={`input ${errors.lastName ? 'input-error' : ''}`}
                  placeholder="Last name"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-error-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <input
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address',
                  },
                })}
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                placeholder="Enter your email"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-error-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="role" className="label">
                I am a
              </label>
              <select
                {...register('role', { required: 'Please select your role' })}
                className={`input ${errors.role ? 'input-error' : ''}`}
              >
                <option value="">Select your role</option>
                <option value="alumni">Alumni</option>
                <option value="student">Current Student</option>
              </select>
              {errors.role && (
                <p className="mt-1 text-sm text-error-600">{errors.role.message}</p>
              )}
            </div>

            {/* Role-specific fields */}
            {/* Alumni form */}
            {watch('role') === 'alumni' && (
              <div className="card p-4 space-y-4">
                <h3 className="text-md font-semibold text-gray-900">Alumni Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Enrollment Number / Student ID</label>
                    <input {...register('enrollmentNumber', { required: 'Enrollment number is required' })} className={`input ${errors.enrollmentNumber ? 'input-error' : ''}`} />
                    {errors.enrollmentNumber && <p className="mt-1 text-sm text-error-600">{errors.enrollmentNumber.message}</p>}
                  </div>
                  <div>
                    <label className="label">Degree Level</label>
                    <select {...register('degreeLevel', { required: 'Degree level is required' })} className={`input ${errors.degreeLevel ? 'input-error' : ''}`}>
                      <option value="Bachelor">Bachelor</option>
                      <option value="Master">Master</option>
                      <option value="PhD">PhD</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Certificate">Certificate</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Branch / Department</label>
                    <input {...register('department', { required: 'Department is required' })} className={`input ${errors.department ? 'input-error' : ''}`} />
                    {errors.department && <p className="mt-1 text-sm text-error-600">{errors.department.message}</p>}
                  </div>
                  <div>
                    <label className="label">Specialization (optional)</label>
                    <input {...register('specialization')} className="input" />
                  </div>
                  <div>
                    <label className="label">Year of Admission</label>
                    <input type="number" {...register('admissionYear', { required: 'Admission year is required' })} className={`input ${errors.admissionYear ? 'input-error' : ''}`} />
                    {errors.admissionYear && <p className="mt-1 text-sm text-error-600">{errors.admissionYear.message}</p>}
                  </div>
                  <div>
                    <label className="label">Year of Graduation</label>
                    <input type="number" {...register('graduationYear', { required: 'Graduation year is required' })} className={`input ${errors.graduationYear ? 'input-error' : ''}`} />
                    {errors.graduationYear && <p className="mt-1 text-sm text-error-600">{errors.graduationYear.message}</p>}
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-gray-800">Current Location</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">City</label>
                    <input {...register('currentCity')} className="input" />
                  </div>
                  <div>
                    <label className="label">Country</label>
                    <input {...register('currentCountry')} className="input" />
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-gray-800">Professional</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Professional Title / Designation</label>
                    <input {...register('professionalTitle')} className="input" />
                  </div>
                  <div>
                    <label className="label">Current Company / Organization</label>
                    <input {...register('currentCompany')} className="input" />
                  </div>
                </div>
                <div>
                  <label className="label">LinkedIn Profile URL</label>
                  <input {...register('linkedin', { pattern: { value: /^https?:\/\//i, message: 'Enter a valid URL' } })} className={`input ${errors.linkedin ? 'input-error' : ''}`} />
                  {errors.linkedin && <p className="mt-1 text-sm text-error-600">{errors.linkedin.message}</p>}
                </div>
                <div>
                  <label className="label">Personal Website (optional)</label>
                  <input {...register('website')} className="input" />
                </div>
              </div>
            )}

            {/* Student form */}
            {watch('role') === 'student' && (
              <div className="card p-4 space-y-4">
                <h3 className="text-md font-semibold text-gray-900">Student Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Enrollment Number / Student ID</label>
                    <input {...register('enrollmentNumber', { required: 'Enrollment number is required' })} className={`input ${errors.enrollmentNumber ? 'input-error' : ''}`} />
                    {errors.enrollmentNumber && <p className="mt-1 text-sm text-error-600">{errors.enrollmentNumber.message}</p>}
                  </div>
                  <div>
                    <label className="label">Course / Degree</label>
                    <input {...register('course', { required: 'Course is required' })} className={`input ${errors.course ? 'input-error' : ''}`} />
                    {errors.course && <p className="mt-1 text-sm text-error-600">{errors.course.message}</p>}
                  </div>
                  <div>
                    <label className="label">Branch / Department</label>
                    <input {...register('department', { required: 'Department is required' })} className={`input ${errors.department ? 'input-error' : ''}`} />
                    {errors.department && <p className="mt-1 text-sm text-error-600">{errors.department.message}</p>}
                  </div>
                  <div>
                    <label className="label">Year of Admission</label>
                    <input type="number" {...register('admissionYear', { required: 'Admission year is required' })} className={`input ${errors.admissionYear ? 'input-error' : ''}`} />
                    {errors.admissionYear && <p className="mt-1 text-sm text-error-600">{errors.admissionYear.message}</p>}
                  </div>
                  <div>
                    <label className="label">Expected Graduation Year</label>
                    <input type="number" {...register('graduationYear', { required: 'Graduation year is required' })} className={`input ${errors.graduationYear ? 'input-error' : ''}`} />
                    {errors.graduationYear && <p className="mt-1 text-sm text-error-600">{errors.graduationYear.message}</p>}
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-gray-800">Current Location</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">City</label>
                    <input {...register('currentCity')} className="input" />
                  </div>
                  <div>
                    <label className="label">Country</label>
                    <input {...register('currentCountry')} className="input" />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="phone" className="label">
                Phone Number (Optional)
              </label>
              <input
                {...register('phone')}
                type="tel"
                autoComplete="tel"
                className="input"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="label">
                Date of Birth (Optional)
              </label>
              <input
                {...register('dateOfBirth')}
                type="date"
                className="input"
              />
            </div>

            <div>
              <label htmlFor="gender" className="label">
                Gender (Optional)
              </label>
              <select
                {...register('gender')}
                className="input"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
                    },
                  })}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-error-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) =>
                      value === password || 'Passwords do not match',
                  })}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-error-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              required
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="terms" className="ml-2 block text-sm text-gray-900">
              I agree to the{' '}
              <Link to="/terms" className="text-primary-600 hover:text-primary-500">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-primary-600 hover:text-primary-500">
                Privacy Policy
              </Link>
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <LoadingSpinner size="sm" />
              ) : (
                'Create Account'
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
