const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./models/User');
const Alumni = require('./models/Alumni');
const Event = require('./models/Event');

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

// Sample users data (Indian context)
const sampleUsers = [
  {
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'aarav.sharma@example.com',
    password: 'password123',
    role: 'alumni',
    phone: '+91-98765-0101',
    dateOfBirth: new Date('1990-05-15'),
    gender: 'male',
    address: {
      street: '12 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      zipCode: '560001'
    },
    isVerified: true
  },
  {
    firstName: 'Isha',
    lastName: 'Verma',
    email: 'isha.verma@example.com',
    password: 'password123',
    role: 'alumni',
    phone: '+91-98765-0102',
    dateOfBirth: new Date('1988-08-22'),
    gender: 'female',
    address: {
      street: '221B Rajpur Road',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      zipCode: '110001'
    },
    isVerified: true
  },
  {
    firstName: 'Rohan',
    lastName: 'Mehta',
    email: 'rohan.mehta@example.com',
    password: 'password123',
    role: 'alumni',
    phone: '+91-98765-0103',
    dateOfBirth: new Date('1992-03-10'),
    gender: 'male',
    address: {
      street: '5 Marine Drive',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      zipCode: '400001'
    },
    isVerified: true
  },
  {
    firstName: 'Neha',
    lastName: 'Kapoor',
    email: 'neha.kapoor@example.com',
    password: 'password123',
    role: 'alumni',
    phone: '+91-98765-0104',
    dateOfBirth: new Date('1991-11-05'),
    gender: 'female',
    address: {
      street: '89 Salt Lake',
      city: 'Kolkata',
      state: 'West Bengal',
      country: 'India',
      zipCode: '700091'
    },
    isVerified: true
  },
  {
    firstName: 'Vikram',
    lastName: 'Singh',
    email: 'vikram.singh@example.com',
    password: 'password123',
    role: 'alumni',
    phone: '+91-98765-0105',
    dateOfBirth: new Date('1989-07-18'),
    gender: 'male',
    address: {
      street: '42 Banjara Hills',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      zipCode: '500034'
    },
    isVerified: true
  },
  {
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'admin@alumni.com',
    password: 'admin123',
    role: 'admin',
    phone: '+91-90000-00000',
    isVerified: true
  },
  {
    firstName: 'Ananya',
    lastName: 'Rao',
    email: 'ananya.rao@student.edu',
    password: 'student123',
    role: 'student',
    phone: '+91-98765-0201',
    dateOfBirth: new Date('2002-03-15'),
    gender: 'female',
    isVerified: true
  },
  {
    firstName: 'Kunal',
    lastName: 'Patel',
    email: 'kunal.patel@student.edu',
    password: 'student123',
    role: 'student',
    phone: '+91-98765-0202',
    dateOfBirth: new Date('2001-07-22'),
    gender: 'male',
    isVerified: true
  },
  {
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@student.edu',
    password: 'student123',
    role: 'student',
    phone: '+91-98765-0203',
    dateOfBirth: new Date('2003-11-10'),
    gender: 'female',
    isVerified: true
  },
  {
    firstName: 'Arjun',
    lastName: 'Iyer',
    email: 'arjun.iyer@student.edu',
    password: 'student123',
    role: 'student',
    phone: '+91-98765-0204',
    dateOfBirth: new Date('2002-05-18'),
    gender: 'male',
    isVerified: true
  },
  {
    firstName: 'Simran',
    lastName: 'Kaur',
    email: 'simran.kaur@student.edu',
    password: 'student123',
    role: 'student',
    phone: '+91-98765-0205',
    dateOfBirth: new Date('2001-09-25'),
    gender: 'female',
    isVerified: true
  }
];

// Sample alumni data (Indian context)
const sampleAlumni = [
  {
    studentId: 'STU001',
    graduationYear: 2015,
    degree: 'Bachelor',
    department: 'Computer Science',
    specialization: 'Software Engineering',
    currentJobTitle: 'Senior Software Engineer',
    currentCompany: 'Infosys',
    industry: 'IT Services',
    workExperience: [
      {
        company: 'Infosys',
        position: 'Senior Software Engineer',
        startDate: new Date('2020-01-01'),
        current: true,
        description: 'Leading development of cloud infrastructure solutions'
      },
      {
        company: 'TCS',
        position: 'Software Engineer',
        startDate: new Date('2018-06-01'),
        endDate: new Date('2019-12-31'),
        description: 'Developed web applications using React and Node.js'
      }
    ],
    skills: ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Docker'],
    achievements: [
      {
        title: 'Employee of the Year',
        description: 'Recognized for outstanding contribution to cloud infrastructure',
        date: new Date('2023-12-01'),
        category: 'professional'
      }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/aaravsharma',
      github: 'https://github.com/aaravsharma',
      website: 'https://aarav.dev'
    },
    bio: 'Passionate software engineer with 8+ years of experience in full-stack development. Love mentoring new developers and contributing to open source projects.',
    isAvailableForMentorship: true,
    mentorshipAreas: ['Software Engineering', 'Career Development', 'Technical Interviews'],
    isAvailableForHiring: false,
    jobPreferences: {
      location: ['Bengaluru', 'Remote'],
      remote: true,
      salaryRange: {
        min: 120000,
        max: 180000,
        currency: 'INR'
      }
    }
  },
  {
    studentId: 'STU002',
    graduationYear: 2013,
    degree: 'Master',
    department: 'MBA',
    specialization: 'Marketing',
    currentJobTitle: 'Marketing Director',
    currentCompany: 'Hindustan Unilever',
    industry: 'FMCG',
    workExperience: [
      {
        company: 'Hindustan Unilever',
        position: 'Marketing Director',
        startDate: new Date('2019-03-01'),
        current: true,
        description: 'Leading global marketing campaigns for consumer products'
      },
      {
        company: 'Marico',
        position: 'Senior Marketing Manager',
        startDate: new Date('2016-01-01'),
        endDate: new Date('2019-02-28'),
        description: 'Managed digital marketing strategies and brand partnerships'
      }
    ],
    skills: ['Digital Marketing', 'Brand Management', 'Analytics', 'Social Media', 'Content Strategy'],
    achievements: [
      {
        title: 'Marketing Excellence Award',
        description: 'Led campaign that increased brand awareness by 40%',
        date: new Date('2023-06-01'),
        category: 'professional'
      }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/ishaverma',
      twitter: 'https://twitter.com/ishaverma'
    },
    bio: 'Strategic marketing professional with expertise in digital campaigns and brand development. Passionate about creating meaningful connections between brands and consumers.',
    isAvailableForMentorship: true,
    mentorshipAreas: ['Marketing Strategy', 'Brand Development', 'Digital Marketing'],
    isAvailableForHiring: true,
    jobPreferences: {
      location: ['Mumbai', 'New Delhi'],
      remote: false,
      salaryRange: {
        min: 100000,
        max: 150000,
        currency: 'INR'
      }
    }
  },
  {
    studentId: 'STU003',
    graduationYear: 2017,
    degree: 'Bachelor',
    department: 'Electrical Engineering',
    specialization: 'Embedded Systems',
    currentJobTitle: 'Hardware Engineer',
    currentCompany: 'Tata Motors',
    industry: 'Automotive',
    workExperience: [
      {
        company: 'Tata Motors',
        position: 'Hardware Engineer',
        startDate: new Date('2021-01-01'),
        current: true,
        description: 'Designing and testing electric vehicle components'
      },
      {
        company: 'Bosch India',
        position: 'Junior Engineer',
        startDate: new Date('2018-06-01'),
        endDate: new Date('2020-12-31'),
        description: 'Worked on microprocessor design and testing'
      }
    ],
    skills: ['C/C++', 'Python', 'Embedded Systems', 'PCB Design', 'Automotive Electronics'],
    achievements: [
      {
        title: 'Innovation Award',
        description: 'Contributed to breakthrough in battery management systems',
        date: new Date('2023-09-01'),
        category: 'professional'
      }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/rohanmehta',
      github: 'https://github.com/rohanmehta'
    },
    bio: 'Hardware engineer passionate about sustainable technology and electric vehicles. Always excited to work on cutting-edge automotive innovations.',
    isAvailableForMentorship: false,
    isAvailableForHiring: false
  },
  {
    studentId: 'STU004',
    graduationYear: 2016,
    degree: 'Master',
    department: 'Data Science',
    specialization: 'Machine Learning',
    currentJobTitle: 'Data Scientist',
    currentCompany: 'Flipkart',
    industry: 'E-commerce',
    workExperience: [
      {
        company: 'Flipkart',
        position: 'Data Scientist',
        startDate: new Date('2020-08-01'),
        current: true,
        description: 'Developing recommendation algorithms and content analysis models'
      },
      {
        company: 'Zomato',
        position: 'Junior Data Scientist',
        startDate: new Date('2018-01-01'),
        endDate: new Date('2020-07-31'),
        description: 'Built music recommendation systems and user behavior analysis'
      }
    ],
    skills: ['Python', 'R', 'Machine Learning', 'Deep Learning', 'SQL', 'TensorFlow', 'PyTorch'],
    achievements: [
      {
        title: 'Best Paper Award',
        description: 'Published research on recommendation systems at ICML',
        date: new Date('2023-07-01'),
        category: 'academic'
      }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/nehakapoor',
      github: 'https://github.com/nehakapoor'
    },
    bio: 'Data scientist with a passion for machine learning and recommendation systems. Love solving complex problems with data and creating impactful solutions.',
    isAvailableForMentorship: true,
    mentorshipAreas: ['Data Science', 'Machine Learning', 'Career Transition'],
    isAvailableForHiring: true,
    jobPreferences: {
      location: ['Bengaluru', 'Remote'],
      remote: true,
      salaryRange: {
        min: 110000,
        max: 160000,
        currency: 'INR'
      }
    }
  },
  {
    studentId: 'STU005',
    graduationYear: 2014,
    degree: 'Bachelor',
    department: 'Mechanical Engineering',
    specialization: 'Robotics',
    currentJobTitle: 'Robotics Engineer',
    currentCompany: 'ABB India',
    industry: 'Robotics',
    workExperience: [
      {
        company: 'ABB India',
        position: 'Robotics Engineer',
        startDate: new Date('2019-01-01'),
        current: true,
        description: 'Designing and programming advanced robotic systems'
      },
      {
        company: 'Tata Elxsi',
        position: 'Mechanical Engineer',
        startDate: new Date('2016-06-01'),
        endDate: new Date('2018-12-31'),
        description: 'Developed components for consumer robotics products'
      }
    ],
    skills: ['CAD', 'Robotics', 'Control Systems', 'Python', 'C++', 'ROS'],
    achievements: [
      {
        title: 'Patent Award',
        description: 'Co-invented novel locomotion mechanism for quadruped robots',
        date: new Date('2023-03-01'),
        category: 'professional'
      }
    ],
    socialLinks: {
      linkedin: 'https://linkedin.com/in/vikramsingh',
      website: 'https://vikram.robotics'
    },
    bio: 'Robotics engineer fascinated by the intersection of mechanical design and artificial intelligence. Dedicated to advancing the field of autonomous robotics.',
    isAvailableForMentorship: true,
    mentorshipAreas: ['Robotics', 'Mechanical Engineering', 'Innovation'],
    isAvailableForHiring: false
  }
];

// Sample events data (Indian cities)
const sampleEvents = [
  {
    title: 'Annual Alumni Reunion 2024',
    description: 'Join us for our biggest alumni gathering of the year! Network with fellow graduates, meet current students, and celebrate our shared journey. The event will feature keynote speakers, career workshops, and plenty of opportunities to reconnect.',
    eventType: 'reunion',
    startDate: new Date('2024-06-15T10:00:00Z'),
    endDate: new Date('2024-06-15T18:00:00Z'),
    location: {
      type: 'physical',
      address: 'IIT Bombay, Main Gate Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India'
    },
    capacity: 500,
    registrationRequired: true,
    registrationDeadline: new Date('2024-06-01T23:59:59Z'),
    registrationFee: {
      amount: 50,
      currency: 'INR',
      description: 'Includes lunch, networking materials, and event swag'
    },
    tags: ['networking', 'reunion', 'career', 'social'],
    status: 'published',
    isPublic: true,
    targetAudience: 'all',
    requirements: ['Valid alumni ID', 'Pre-registration required']
  },
  {
    title: 'Tech Career Workshop: Landing Your Dream Job',
    description: 'A comprehensive workshop covering resume building, interview preparation, and networking strategies specifically for tech careers. Led by industry professionals and successful alumni.',
    eventType: 'workshop',
    startDate: new Date('2024-03-20T14:00:00Z'),
    endDate: new Date('2024-03-20T17:00:00Z'),
    location: {
      type: 'hybrid',
      address: 'Manyata Tech Park',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      virtualLink: 'https://zoom.us/j/123456789'
    },
    capacity: 100,
    registrationRequired: true,
    registrationDeadline: new Date('2024-03-18T23:59:59Z'),
    registrationFee: {
      amount: 0,
      currency: 'USD',
      description: 'Free for all alumni and current students'
    },
    tags: ['career', 'workshop', 'tech', 'interview'],
    status: 'published',
    isPublic: true,
    targetAudience: 'all',
    requirements: ['Laptop recommended for hands-on activities']
  },
  {
    title: 'Startup Pitch Competition',
    description: 'Watch alumni entrepreneurs pitch their innovative startup ideas to a panel of investors and industry experts. Great opportunity to learn about entrepreneurship and potentially find your next career opportunity.',
    eventType: 'networking',
    startDate: new Date('2024-04-10T18:00:00Z'),
    endDate: new Date('2024-04-10T21:00:00Z'),
    location: {
      type: 'physical',
      address: 'T-Hub',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India'
    },
    capacity: 150,
    registrationRequired: true,
    registrationDeadline: new Date('2024-04-08T23:59:59Z'),
    registrationFee: {
      amount: 25,
      currency: 'USD',
      description: 'Includes dinner and networking reception'
    },
    tags: ['startup', 'entrepreneurship', 'pitch', 'networking'],
    status: 'published',
    isPublic: true,
    targetAudience: 'all',
    requirements: ['Business casual attire']
  },
  {
    title: 'Mentorship Program Launch',
    description: 'Kickoff event for our new alumni mentorship program. Connect with potential mentors or mentees, learn about the program structure, and start building meaningful professional relationships.',
    eventType: 'mentorship',
    startDate: new Date('2024-02-28T19:00:00Z'),
    endDate: new Date('2024-02-28T21:00:00Z'),
    location: {
      type: 'virtual',
      virtualLink: 'https://zoom.us/j/987654321',
      meetingId: '987654321',
      meetingPassword: 'mentor2024'
    },
    capacity: 200,
    registrationRequired: true,
    registrationDeadline: new Date('2024-02-26T23:59:59Z'),
    registrationFee: {
      amount: 0,
      currency: 'USD',
      description: 'Free virtual event'
    },
    tags: ['mentorship', 'networking', 'career development'],
    status: 'published',
    isPublic: true,
    targetAudience: 'alumni_only',
    requirements: ['Stable internet connection', 'Webcam recommended']
  },
  {
    title: 'Data Science & AI Seminar',
    description: 'Explore the latest trends in data science and artificial intelligence with presentations from leading researchers and industry practitioners. Topics include machine learning, deep learning, and AI ethics.',
    eventType: 'seminar',
    startDate: new Date('2024-05-05T09:00:00Z'),
    endDate: new Date('2024-05-05T16:00:00Z'),
    location: {
      type: 'physical',
      address: 'IISC Campus',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India'
    },
    capacity: 300,
    registrationRequired: true,
    registrationDeadline: new Date('2024-05-01T23:59:59Z'),
    registrationFee: {
      amount: 75,
      currency: 'USD',
      description: 'Includes breakfast, lunch, and conference materials'
    },
    tags: ['data science', 'AI', 'machine learning', 'research'],
    status: 'published',
    isPublic: true,
    targetAudience: 'all',
    requirements: ['Basic understanding of programming recommended']
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Alumni.deleteMany({});
    await Event.deleteMany({});
    console.log('Cleared existing data');

    // Create users (ensure passwords are hashed before insertMany since save hooks don't run)
    const usersWithHashedPasswords = await Promise.all(
      sampleUsers.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10)
      }))
    );

    const createdUsers = await User.insertMany(usersWithHashedPasswords);
    console.log(`Created ${createdUsers.length} users`);

    // Create alumni profiles (skip admin user)
    const alumniUsers = createdUsers.filter(user => user.role === 'alumni');
    const alumniData = sampleAlumni.map((alumni, index) => ({
      ...alumni,
      user: alumniUsers[index]._id
    }));

    const createdAlumni = await Alumni.insertMany(alumniData);
    console.log(`Created ${createdAlumni.length} alumni profiles`);

    // Create events (assign admin as organizer)
    const adminUser = createdUsers.find(user => user.role === 'admin');
    const eventsData = sampleEvents.map(event => ({
      ...event,
      organizer: adminUser._id
    }));

    const createdEvents = await Event.insertMany(eventsData);
    console.log(`Created ${createdEvents.length} events`);

    console.log('Database seeding completed successfully!');
    console.log('\nSample login credentials:');
    console.log('Admin: admin@alumni.com / admin123');
    console.log('Alumni: aarav.sharma@example.com / password123');
    console.log('Alumni: isha.verma@example.com / password123');
    console.log('Alumni: rohan.mehta@example.com / password123');
    console.log('Alumni: neha.kapoor@example.com / password123');
    console.log('Alumni: vikram.singh@example.com / password123');
    console.log('Students: ananya.rao@student.edu / student123');
    console.log('Students: kunal.patel@student.edu / student123');
    console.log('Students: priya.nair@student.edu / student123');
    console.log('Students: arjun.iyer@student.edu / student123');
    console.log('Students: simran.kaur@student.edu / student123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run the seed function
connectDB().then(() => {
  seedDatabase();
});
