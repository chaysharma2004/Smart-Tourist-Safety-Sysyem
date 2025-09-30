const express = require('express');
const Zone = require('../models/Zone');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all active zones
router.get('/', async (req, res) => {
  try {
    const { type } = req.query;
    
    const query = { isActive: true };
    if (type) query.type = type;

    const zones = await Zone.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ zones });
  } catch (error) {
    console.error('Get zones error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get zones near a location
router.get('/nearby/:lat/:lng', auth, async (req, res) => {
  try {
    const { lat, lng, radius = 10000 } = req.query; // radius in meters
    
    const zones = await Zone.find({
      'center.latitude': {
        $gte: parseFloat(lat) - (radius / 111000),
        $lte: parseFloat(lat) + (radius / 111000)
      },
      'center.longitude': {
        $gte: parseFloat(lng) - (radius / (111000 * Math.cos(parseFloat(lat) * Math.PI / 180))),
        $lte: parseFloat(lng) + (radius / (111000 * Math.cos(parseFloat(lat) * Math.PI / 180)))
      },
      isActive: true
    });

    // Check which zones actually contain the point
    const containingZones = zones.filter(zone => 
      zone.containsPoint(parseFloat(lat), parseFloat(lng))
    );

    res.json({ 
      zones: containingZones,
      allNearbyZones: zones
    });
  } catch (error) {
    console.error('Get nearby zones error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Check if location is in any zone
router.post('/check-location', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const zones = await Zone.find({ isActive: true });
    const alerts = [];

    for (const zone of zones) {
      if (zone.containsPoint(latitude, longitude)) {
        alerts.push({
          zoneId: zone._id,
          zoneName: zone.name,
          zoneType: zone.type,
          alertMessage: zone.alertMessage || `You are in a ${zone.type} zone`,
          restrictions: zone.restrictions,
          contactInfo: zone.contactInfo
        });
      }
    }

    res.json({ 
      inZone: alerts.length > 0,
      alerts,
      location: { latitude, longitude }
    });
  } catch (error) {
    console.error('Check location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new zone (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      center,
      radius,
      alertMessage,
      restrictions,
      contactInfo
    } = req.body;

    if (!name || !type || !center || !radius) {
      return res.status(400).json({ 
        message: 'Name, type, center coordinates, and radius are required' 
      });
    }

    const zone = new Zone({
      name,
      description,
      type,
      center,
      radius,
      alertMessage,
      restrictions: restrictions || [],
      contactInfo,
      createdBy: req.userId
    });

    await zone.save();

    res.status(201).json({
      message: 'Zone created successfully',
      zone
    });
  } catch (error) {
    console.error('Create zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update zone (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      center,
      radius,
      alertMessage,
      restrictions,
      contactInfo,
      isActive
    } = req.body;

    const zone = await Zone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone not found' });
    }

    // Update fields
    if (name) zone.name = name;
    if (description !== undefined) zone.description = description;
    if (type) zone.type = type;
    if (center) zone.center = center;
    if (radius) zone.radius = radius;
    if (alertMessage !== undefined) zone.alertMessage = alertMessage;
    if (restrictions) zone.restrictions = restrictions;
    if (contactInfo) zone.contactInfo = contactInfo;
    if (isActive !== undefined) zone.isActive = isActive;

    zone.lastUpdated = new Date();
    await zone.save();

    res.json({
      message: 'Zone updated successfully',
      zone
    });
  } catch (error) {
    console.error('Update zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete zone (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone not found' });
    }

    await Zone.findByIdAndDelete(req.params.id);

    res.json({ message: 'Zone deleted successfully' });
  } catch (error) {
    console.error('Delete zone error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get zone statistics
router.get('/:id/stats', adminAuth, async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);
    if (!zone) {
      return res.status(404).json({ message: 'Zone not found' });
    }

    // Get incident count for this zone
    const Incident = require('../models/Incident');
    const incidentCount = await Incident.countDocuments({
      'location.latitude': {
        $gte: zone.center.latitude - (zone.radius / 111000),
        $lte: zone.center.latitude + (zone.radius / 111000)
      },
      'location.longitude': {
        $gte: zone.center.longitude - (zone.radius / (111000 * Math.cos(zone.center.latitude * Math.PI / 180))),
        $lte: zone.center.longitude + (zone.radius / (111000 * Math.cos(zone.center.latitude * Math.PI / 180)))
      }
    });

    res.json({
      zone: {
        id: zone._id,
        name: zone.name,
        type: zone.type,
        radius: zone.radius
      },
      statistics: {
        totalIncidents: incidentCount,
        totalAlerts: zone.statistics.totalAlerts,
        lastAlert: zone.statistics.lastAlert,
        averageResponseTime: zone.statistics.averageResponseTime
      }
    });
  } catch (error) {
    console.error('Get zone stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
