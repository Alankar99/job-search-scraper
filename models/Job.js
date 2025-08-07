const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  salary: {
    type: String,
    default: 'Not specified'
  },
  type: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
    default: 'Full-time'
  },
  experience: {
    type: String,
    default: 'Not specified'
  },
  skills: [{
    type: String,
    trim: true
  }],
  url: {
    type: String,
    required: true
  },
  source: {
    type: String,
    required: true,
    enum: ['Indeed', 'LinkedIn', 'Glassdoor', 'Remote.co', 'RemoteOK', 'Arbeitnow']
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  scrapedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better search performance
jobSchema.index({ title: 'text', company: 'text', description: 'text' });
jobSchema.index({ source: 1, postedDate: -1 });
jobSchema.index({ isActive: 1 });

module.exports = mongoose.model('Job', jobSchema);
