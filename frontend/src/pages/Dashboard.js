import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  UserGroupIcon, 
  CalendarDaysIcon, 
  ChartBarIcon,
  AcademicCapIcon,
  BellIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    { name: 'Total Alumni', value: '10,247', icon: UserGroupIcon, change: '+12%' },
    { name: 'Upcoming Events', value: '23', icon: CalendarDaysIcon, change: '+5' },
    { name: 'Active Mentors', value: '156', icon: AcademicCapIcon, change: '+8%' },
    { name: 'Job Postings', value: '42', icon: ChartBarIcon, change: '+15%' },
  ];

  const recentActivities = [
    { id: 1, type: 'event', message: 'New networking event scheduled for next week', time: '2 hours ago' },
    { id: 2, type: 'mentor', message: 'John Doe is now available for mentorship', time: '4 hours ago' },
    { id: 3, type: 'job', message: 'New job posting in Software Engineering', time: '6 hours ago' },
    { id: 4, type: 'alumni', message: 'Sarah Wilson joined the alumni network', time: '1 day ago' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's what's happening in your alumni community today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-sm text-success-600">{stat.change}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Recent Activities</h3>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <BellIcon className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="card-body space-y-4">
              <button className="w-full btn-primary text-left">
                <UserGroupIcon className="h-5 w-5 mr-2" />
                Browse Alumni Directory
                <ArrowRightIcon className="h-4 w-4 ml-auto" />
              </button>
              <button className="w-full btn-outline text-left">
                <CalendarDaysIcon className="h-5 w-5 mr-2" />
                View Upcoming Events
                <ArrowRightIcon className="h-4 w-4 ml-auto" />
              </button>
              <button className="w-full btn-outline text-left">
                <AcademicCapIcon className="h-5 w-5 mr-2" />
                Find a Mentor
                <ArrowRightIcon className="h-4 w-4 ml-auto" />
              </button>
              <button className="w-full btn-outline text-left">
                <ChartBarIcon className="h-5 w-5 mr-2" />
                Browse Jobs
                <ArrowRightIcon className="h-4 w-4 ml-auto" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
