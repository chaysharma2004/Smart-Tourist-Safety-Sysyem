const express = require('express');
const Incident = require('../models/Incident');
const User = require('../models/User');
const Zone = require('../models/Zone');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all incidents (admin only)
router.get('/incidents', adminAuth, async (req, res) => {
  try {
    const { 
      status, 
      type, 
      severity, 
      priority, 
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (priority) query.priority = priority;

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const incidents = await Incident.find(query)
      .populate('reporter', 'name email phoneNumber')
      .populate('assignedTo', 'name email')
      .populate('resolution.resolvedBy', 'name email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Incident.countDocuments(query);

    res.json({
      incidents,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all incidents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get incident statistics
router.get('/incidents/stats', adminAuth, async (req, res) => {
  try {
    const totalIncidents = await Incident.countDocuments();
    const incidentsByStatus = await Incident.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const incidentsByType = await Incident.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const incidentsBySeverity = await Incident.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);
    const recentIncidents = await Incident.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    const emergencyIncidents = await Incident.countDocuments({
      isEmergency: true,
      status: { $in: ['reported', 'investigating'] }
    });

    res.json({
      totalIncidents,
      recentIncidents,
      emergencyIncidents,
      incidentsByStatus,
      incidentsByType,
      incidentsBySeverity
    });
  } catch (error) {
    console.error('Get incident stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update incident (admin only)
router.put('/incidents/:id', adminAuth, async (req, res) => {
  try {
    const {
      status,
      priority,
      severity,
      assignedTo,
      resolution
    } = req.body;

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    // Update fields
    if (status) incident.status = status;
    if (priority) incident.priority = priority;
    if (severity) incident.severity = severity;
    if (assignedTo) incident.assignedTo = assignedTo;
    if (resolution) {
      incident.resolution = {
        ...resolution,
        resolvedBy: req.userId,
        resolvedAt: new Date()
      };
    }

    await incident.save();

    res.json({
      message: 'Incident updated successfully',
      incident
    });
  } catch (error) {
    console.error('Update incident error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (admin only)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { idNumber: { $regex: search, $options: 'i' } }
      ];
    }
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user status (admin only)
router.put('/users/:id/status', adminAuth, async (req, res) => {
  try {
    const { isActive, isAdmin } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (isActive !== undefined) user.isActive = isActive;
    if (isAdmin !== undefined) user.isAdmin = isAdmin;

    await user.save();

    res.json({
      message: 'User status updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all zones (admin only)
router.get('/zones', adminAuth, async (req, res) => {
  try {
    const { type, isActive, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const zones = await Zone.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Zone.countDocuments(query);

    res.json({
      zones,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get zones error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard statistics
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalIncidents = await Incident.countDocuments();
    const openIncidents = await Incident.countDocuments({ 
      status: { $in: ['reported', 'investigating'] } 
    });
    const emergencyIncidents = await Incident.countDocuments({ 
      isEmergency: true,
      status: { $in: ['reported', 'investigating'] }
    });
    const totalZones = await Zone.countDocuments();
    const activeZones = await Zone.countDocuments({ isActive: true });

    // Recent activity
    const recentIncidents = await Incident.find()
      .populate('reporter', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      statistics: {
        totalUsers,
        activeUsers,
        totalIncidents,
        openIncidents,
        emergencyIncidents,
        totalZones,
        activeZones
      },
      recentActivity: {
        incidents: recentIncidents,
        users: recentUsers
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
