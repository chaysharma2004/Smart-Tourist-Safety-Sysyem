import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User';
import Incident from './models/Incident';
import Zone from './models/Zone';

dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI || '';
  if (!uri) throw new Error('MONGODB_URI not set');
  await mongoose.connect(uri);

  await User.deleteMany({});
  await Incident.deleteMany({});
  await Zone.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    passwordHash,
    idNumber: 'ADM-001',
    role: 'admin',
  });
  const user = await User.create({
    name: 'Tourist One',
    email: 'user@example.com',
    passwordHash,
    idNumber: 'USR-001',
    role: 'user',
  });

  const zone = await Zone.create({
    name: 'Unsafe Demo Zone',
    type: 'unsafe',
    polygon: [[[-122.42, 37.77], [-122.41, 37.77], [-122.41, 37.78], [-122.42, 37.78], [-122.42, 37.77]]],
  });

  await Incident.create({
    userId: user._id,
    type: 'theft',
    description: 'Phone stolen near the square',
    location: { lat: 37.775, lng: -122.418 },
    status: 'open',
  });

  // eslint-disable-next-line no-console
  console.log('Seeded:', { admin: admin.email, user: user.email, zone: zone.name });
  await mongoose.disconnect();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});


