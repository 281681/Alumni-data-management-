const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Internship title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  company: {
    type: String,
    required: [true, 'Company/Organization is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [8000, 'Description cannot exceed 8000 characters']
  },
  location: {
    type: String,
    default: 'Remote'
  },
  type: {
    type: String,
    enum: ['remote', 'onsite', 'hybrid'],
    default: 'remote'
  },
  durationWeeks: {
    type: Number
  },
  startDate: {
    type: Date
  },
  applicationDeadline: {
    type: Date
  },
  stipend: {
    amount: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    isUnpaid: {
      type: Boolean,
      default: false
    },
    period: {
      type: String,
      enum: ['hourly', 'weekly', 'monthly', 'total'],
      default: 'monthly'
    }
  },
  eligibility: {
    type: String
  },
  skills: [{ type: String }],
  perks: [{ type: String }],
  responsibilities: [{ type: String }],
  openings: { type: Number },
  department: { type: String },
  workHours: { type: String },
  selectionProcess: { type: String },
  companyWebsite: { type: String },
  logoUrl: { type: String },
  applyUrl: { type: String },
  contactName: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['draft', 'open', 'closed'],
    default: 'open'
  }
}, {
  timestamps: true
});

internshipSchema.index({ title: 'text', company: 'text', description: 'text', skills: 'text' });
internshipSchema.index({ status: 1, isPublic: 1, applicationDeadline: 1 });

module.exports = mongoose.model('Internship', internshipSchema);


