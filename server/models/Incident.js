const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['theft', 'assault', 'medical', 'lost', 'harassment', 'accident', 'other']
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    address: {
      type: String,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      trim: true
    }
  },
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    required: true,
    enum: ['reported', 'investigating', 'resolved', 'closed'],
    default: 'reported'
  },
  priority: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  attachments: [{
    filename: String,
    url: String,
    type: String
  }],
  witnesses: [{
    name: String,
    contact: String,
    statement: String
  }],
  resolution: {
    description: String,
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  emergencyContacted: {
    type: Boolean,
    default: false
  },
  emergencyResponseTime: Number, // in seconds
  tags: [String],
  estimatedResolutionTime: Date
}, {
  timestamps: true
});

// Index for geospatial queries
incidentSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

// Index for status and priority queries
incidentSchema.index({ status: 1, priority: 1, createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
