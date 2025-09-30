const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const Zone = require('../server/models/Zone');

async function seedData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tourist-safety');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Zone.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@touristguard.com',
      password: 'admin123',
      idNumber: 'ADMIN001',
      nationality: 'Global',
      phoneNumber: '+1-555-0123',
      emergencyContact: {
        name: 'Emergency Contact',
        phone: '+1-555-0124',
        relationship: 'colleague'
      },
      isAdmin: true,
      isActive: true
    });
    adminUser.generateDigitalId();
    await adminUser.save();
    console.log('Created admin user');

    // Create sample regular user
    const regularUser = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      idNumber: 'USER001',
      nationality: 'United States',
      phoneNumber: '+1-555-0125',
      emergencyContact: {
        name: 'Jane Doe',
        phone: '+1-555-0126',
        relationship: 'spouse'
      },
      isAdmin: false,
      isActive: true
    });
    regularUser.generateDigitalId();
    await regularUser.save();
    console.log('Created regular user');

    // Create sample safety zones
    const zones = [
      {
        name: 'Downtown Safe Zone',
        description: 'Monitored downtown area with high security presence',
        type: 'safe',
        center: { latitude: 40.7128, longitude: -74.0060 },
        radius: 1000,
        alertMessage: 'You are in a safe zone with 24/7 monitoring',
        restrictions: [],
        contactInfo: {
          name: 'Downtown Security',
          phone: '+1-555-0101',
          email: 'security@downtown.com'
        },
        createdBy: adminUser._id
      },
      {
        name: 'Construction Warning Zone',
        description: 'Active construction area - exercise caution',
        type: 'warning',
        center: { latitude: 40.7589, longitude: -73.9851 },
        radius: 500,
        alertMessage: 'Construction zone ahead - please use alternative routes',
        restrictions: ['caution', 'alternative_routes'],
        contactInfo: {
          name: 'Construction Safety',
          phone: '+1-555-0102',
          email: 'safety@construction.com'
        },
        createdBy: adminUser._id
      },
      {
        name: 'Restricted Government Area',
        description: 'Government buildings - restricted access',
        type: 'restricted',
        center: { latitude: 40.7489, longitude: -73.9857 },
        radius: 200,
        alertMessage: 'Restricted area - authorized personnel only',
        restrictions: ['no_entry', 'authorized_only'],
        contactInfo: {
          name: 'Security Office',
          phone: '+1-555-0103',
          email: 'security@gov.com'
        },
        createdBy: adminUser._id
      },
      {
        name: 'High Crime Alert Zone',
        description: 'Area with reported criminal activity',
        type: 'danger',
        center: { latitude: 40.7505, longitude: -73.9934 },
        radius: 800,
        alertMessage: 'High crime area - avoid if possible, stay alert',
        restrictions: ['avoid_if_possible', 'stay_alert'],
        contactInfo: {
          name: 'Police Department',
          phone: '+1-555-0104',
          email: 'police@city.com'
        },
        createdBy: adminUser._id
      }
    ];

    for (const zoneData of zones) {
      const zone = new Zone(zoneData);
      await zone.save();
    }
    console.log('Created sample safety zones');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\nSample accounts:');
    console.log('Admin: admin@touristguard.com / admin123');
    console.log('User: john@example.com / password123');
    console.log('\nYou can now start the application and test with these accounts.');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedData();
