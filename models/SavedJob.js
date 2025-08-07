const mongoose = require('mongoose');

const savedJobSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  status: {
    type: String,
    enum: ['saved', 'applied', 'interviewed', 'rejected', 'accepted'],
    default: 'saved'
  },
  appliedDate: {
    type: Date
  },
  notes: {
    type: String,
    trim: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Ensure unique user-job combination
savedJobSchema.index({ user: 1, job: 1 }, { unique: true });

// Index for better query performance
savedJobSchema.index({ user: 1, status: 1 });
savedJobSchema.index({ user: 1, appliedDate: -1 });

module.exports = mongoose.model('SavedJob', savedJobSchema);
