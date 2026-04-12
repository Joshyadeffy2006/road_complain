const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  lat: {
    type: Number,
    required: true
  },
  lng: {
    type: Number,
    required: true
  },
  severity: {
    type: Number,
    min: 1,
    max: 5,
    default: 1
  },
  roadImportance: {
    type: Number,
    min: 1,
    max: 5,
    default: 1
  },
  photo: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  similarCount: {
    type: Number,
    default: 1
  },
  priorityScore: {
    type: Number,
    default: 0
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for location-based queries
complaintSchema.index({ lat: 1, lng: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);