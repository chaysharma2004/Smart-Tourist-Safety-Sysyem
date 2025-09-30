const express = require('express');
const Incident = require('../models/Incident');
const Zone = require('../models/Zone');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create new incident report
router.post('/', auth, async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      location,
      severity,
      priority,
      isEmergency,
      witnesses,
      tags
    } = req.body;

    // Validate required fields
    if (!type || !title || !description || !location) {
      return res.status(400).json({ 
        message: 'Type, title, description, and location are required' 
      });
    }

    // Check if location is in any danger zones
    const dangerZones = await Zone.find({ 
      type: { $in: ['danger', 'restricted'] }, 
      isActive: true 
    });

    let zoneAlert = null;
    for (const zone of dangerZones) {
      if (zone.containsPoint(location.latitude, location.longitude)) {
        zoneAlert = {
          zoneName: zone.name,
          zoneType: zone.type,
          alertMessage: zone.alertMessage || 'You are in a restricted area',
          restrictions: zone.restrictions
        };
        break;
      }
    }

    // Create incident
    const incident = new Incident({
      reporter: req.userId,
      type,
      title,
      description,
      location,
      severity: severity || 'medium',
      priority: priority || 'medium',
      isEmergency: isEmergency || false,
      witnesses: witnesses || [],
      tags: tags || []
    });

    await incident.save();

    // If emergency, mark as urgent and high priority
    if (isEmergency) {
      incident.priority = 'urgent';
      incident.severity = 'critical';
      await incident.save();
    }

    res.status(201).json({
      message: 'Incident reported successfully',
      incident,
      zoneAlert
    });
  } catch (error) {
    console.error('Incident creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all incidents for a user
router.get('/my-incidents', auth, async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    
    const query = { reporter: req.userId };
    if (status) query.status = status;
    if (type) query.type = type;

    const incidents = await Incident.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('assignedTo', 'name email')
      .populate('resolution.resolvedBy', 'name email');

    const total = await Incident.countDocuments(query);

    res.json({
      incidents,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single incident
router.get('/:id', auth, async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('reporter', 'name email phoneNumber')
      .populate('assignedTo', 'name email')
      .populate('resolution.resolvedBy', 'name email');

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Check if user is the reporter or admin
    if (incident.reporter._id.toString() !== req.userId.toString() && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ incident });
  } catch (error) {
    console.error('Get incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update incident status (user can only update their own incidents)
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['reported', 'investigating', 'resolved', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Check if user is the reporter
    if (incident.reporter.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    incident.status = status;
    if (status === 'resolved') {
      incident.resolution = {
        description: req.body.resolutionDescription || 'Resolved by reporter',
        resolvedBy: req.userId,
        resolvedAt: new Date()
      };
    }

    await incident.save();

    res.json({ message: 'Incident status updated', incident });
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add witness to incident
router.post('/:id/witnesses', auth, async (req, res) => {
  try {
    const { name, contact, statement } = req.body;
    
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Check if user is the reporter
    if (incident.reporter.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    incident.witnesses.push({ name, contact, statement });
    await incident.save();

    res.json({ message: 'Witness added successfully', incident });
  } catch (error) {
    console.error('Add witness error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get incidents near a location
router.get('/nearby/:lat/:lng', auth, async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query; // radius in meters
    
    const incidents = await Incident.find({
      'location.latitude': {
        $gte: parseFloat(lat) - (radius / 111000), // rough conversion to degrees
        $lte: parseFloat(lat) + (radius / 111000)
      },
      'location.longitude': {
        $gte: parseFloat(lng) - (radius / (111000 * Math.cos(parseFloat(lat) * Math.PI / 180))),
        $lte: parseFloat(lng) + (radius / (111000 * Math.cos(parseFloat(lat) * Math.PI / 180)))
      },
      status: { $in: ['reported', 'investigating'] }
    })
    .populate('reporter', 'name')
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({ incidents });
  } catch (error) {
    console.error('Get nearby incidents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
