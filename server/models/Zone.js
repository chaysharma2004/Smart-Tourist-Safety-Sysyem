const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['safe', 'warning', 'danger', 'restricted'],
    default: 'safe'
  },
  coordinates: [{
    latitude: Number,
    longitude: Number
  }],
  center: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  radius: {
    type: Number,
    required: true, // in meters
    min: 10,
    max: 10000
  },
  isActive: {
    type: Boolean,
    default: true
  },
  alertMessage: {
    type: String,
    trim: true
  },
  restrictions: [{
    type: String,
    enum: ['no_entry', 'caution', 'emergency_only', 'authorized_only']
  }],
  contactInfo: {
    name: String,
    phone: String,
    email: String
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  statistics: {
    totalAlerts: {
      type: Number,
      default: 0
    },
    lastAlert: Date,
    averageResponseTime: Number
  }
}, {
  timestamps: true
});

// Index for geospatial queries
zoneSchema.index({ 'center.latitude': 1, 'center.longitude': 1 });
zoneSchema.index({ type: 1, isActive: 1 });

// Method to check if a point is within the zone
zoneSchema.methods.containsPoint = function(latitude, longitude) {
  const R = 6371000; // Earth's radius in meters
  const dLat = (latitude - this.center.latitude) * Math.PI / 180;
  const dLon = (longitude - this.center.longitude) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(this.center.latitude * Math.PI / 180) * Math.cos(latitude * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in meters
  
  return distance <= this.radius;
};

module.exports = mongoose.model('Zone', zoneSchema);
