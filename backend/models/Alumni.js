const mongoose = require('mongoose');

const alumniSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    unique: true
  },
  graduationYear: {
    type: Number,
    required: [true, 'Graduation year is required'],
    min: [1900, 'Invalid graduation year'],
    max: [new Date().getFullYear() + 5, 'Invalid graduation year']
  },
  degree: {
    type: String,
    required: [true, 'Degree is required'],
    enum: ['Bachelor', 'Master', 'PhD', 'Diploma', 'Certificate']
  },
  department: {
    type: String,
    required: [true, 'Department is required']
  },
  specialization: {
    type: String
  },
  currentJobTitle: {
    type: String
  },
  currentCompany: {
    type: String
  },
  industry: {
    type: String
  },
  workExperience: [{
    company: String,
    position: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    },
    description: String
  }],
  skills: [{
    type: String
  }],
  achievements: [{
    title: String,
    description: String,
    date: Date,
    category: {
      type: String,
      enum: ['academic', 'professional', 'personal', 'award']
    }
  }],
  socialLinks: {
    linkedin: String,
    twitter: String,
    github: String,
    website: String
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  isAvailableForMentorship: {
    type: Boolean,
    default: false
  },
  mentorshipAreas: [{
    type: String
  }],
  isAvailableForHiring: {
    type: Boolean,
    default: false
  },
  jobPreferences: {
    location: [String],
    remote: Boolean,
    salaryRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'USD'
      }
    }
  },
  contactPreferences: {
    email: {
      type: Boolean,
      default: true
    },
    phone: {
      type: Boolean,
      default: false
    },
    linkedin: {
      type: Boolean,
      default: true
    }
  },
  privacySettings: {
    showEmail: {
      type: Boolean,
      default: false
    },
    showPhone: {
      type: Boolean,
      default: false
    },
    showAddress: {
      type: Boolean,
      default: false
    },
    showWorkExperience: {
      type: Boolean,
      default: true
    }
  },
  lastProfileUpdate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
alumniSchema.index({ user: 1 });
alumniSchema.index({ graduationYear: 1 });
alumniSchema.index({ department: 1 });
alumniSchema.index({ currentCompany: 1 });
alumniSchema.index({ industry: 1 });
alumniSchema.index({ isAvailableForMentorship: 1 });
alumniSchema.index({ isAvailableForHiring: 1 });

// Virtual for full name
alumniSchema.virtual('fullName').get(function() {
  return this.user ? `${this.user.firstName} ${this.user.lastName}` : '';
});

// Ensure virtual fields are serialized
alumniSchema.set('toJSON', {
  virtuals: true
});

module.exports = mongoose.model('Alumni', alumniSchema);
