import React from 'react';
import { Link } from 'react-router-dom';
import { 
  AcademicCapIcon, 
  UserGroupIcon, 
  CalendarDaysIcon,
  ChartBarIcon,
  ArrowRightIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const features = [
    {
      name: 'Alumni Directory',
      description: 'Connect with fellow alumni from your institution. Search by graduation year, department, or industry.',
      icon: UserGroupIcon,
    },
    {
      name: 'Event Management',
      description: 'Stay updated with alumni events, reunions, workshops, and networking opportunities.',
      icon: CalendarDaysIcon,
    },
    {
      name: 'Mentorship Program',
      description: 'Find mentors or become a mentor. Share knowledge and guide the next generation.',
      icon: AcademicCapIcon,
    },
    {
      name: 'Career Opportunities',
      description: 'Discover job opportunities and career growth prospects within the alumni network.',
      icon: ChartBarIcon,
    },
  ];

  const stats = [
    { name: 'Active Alumni', value: '10,000+' },
    { name: 'Events Hosted', value: '500+' },
    { name: 'Mentorship Connections', value: '2,500+' },
    { name: 'Job Placements', value: '1,200+' },
  ];

  const benefits = [
    'Professional networking opportunities',
    'Access to exclusive events and workshops',
    'Mentorship and career guidance',
    'Job opportunities and referrals',
    'Alumni discounts and benefits',
    'Stay connected with your alma mater',
  ];

  return (
    <div className="bg-white">
      {/* Hero Section with Background Image */}
      <div
        className="relative bg-center bg-cover"
        style={{ backgroundImage: "url('/alumni-group-1.jpeg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Welcome to AlumniConnect
            </h1>
            <p className="mt-6 text-lg leading-8 text-primary-100 max-w-3xl mx-auto">
              The premier platform for alumni to connect, network, and grow together. 
              Join thousands of alumni who are building stronger communities and advancing their careers.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/register"
                className="btn-primary bg-white text-primary-600 hover:bg-gray-50 px-8 py-3 text-lg"
              >
                Join Our Community
                <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/alumni"
                className="text-sm font-semibold leading-6 text-white hover:text-primary-100"
              >
                Explore Alumni Directory <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.name} className="text-center">
                <div className="text-3xl font-bold text-primary-600">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to stay connected
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Our platform provides all the tools you need to maintain and grow your alumni network.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.name} className="card p-6 text-center">
                <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-lg bg-primary-100">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{feature.name}</h3>
                <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Why join AlumniConnect?
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Being part of our alumni community opens doors to countless opportunities 
                and lifelong connections that can shape your personal and professional journey.
              </p>
              <div className="mt-8">
                <ul className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircleIcon className="h-6 w-6 text-success-500 mt-0.5 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl p-8">
              <div className="text-center">
                <AcademicCapIcon className="mx-auto h-16 w-16 text-primary-600" />
                <h3 className="mt-4 text-2xl font-bold text-gray-900">
                  Ready to get started?
                </h3>
                <p className="mt-2 text-gray-600">
                  Join thousands of alumni who are already building meaningful connections 
                  and advancing their careers through our platform.
                </p>
                <div className="mt-6">
                  <Link
                    to="/register"
                    className="btn-primary px-8 py-3"
                  >
                    Create Your Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mid-Page Banner with Background Image */}
      <div
        className="relative bg-fixed bg-center bg-cover"
        style={{ backgroundImage: "url('/imagesalumni-group-2.jpeg')" }}
      >
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Together, We Celebrate Achievements</h2>
          <p className="mt-4 text-primary-100 max-w-2xl mx-auto">
            Be part of a thriving community that supports, mentors, and grows together.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary-600">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Start your alumni journey today
            </h2>
            <p className="mt-4 text-lg text-primary-100">
              Don't miss out on the opportunities waiting for you in our alumni community.
            </p>
            <div className="mt-8">
              <Link
                to="/register"
                className="btn bg-white text-primary-600 hover:bg-gray-50 px-8 py-3 text-lg"
              >
                Get Started Now
                <ArrowRightIcon className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
