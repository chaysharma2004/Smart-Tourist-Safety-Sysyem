#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Tourist Safety System...\n');

// Create .env.local file if it doesn't exist
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  const envContent = `# Database
MONGODB_URI=mongodb://localhost:27017/tourist-safety

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration
PORT=5000
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Map Configuration (Optional)
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token-here
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ Created .env.local file');
} else {
  console.log('⚠️  .env.local already exists');
}

// Create server directory if it doesn't exist
const serverDir = path.join(__dirname, 'server');
if (!fs.existsSync(serverDir)) {
  fs.mkdirSync(serverDir, { recursive: true });
  console.log('✅ Created server directory');
}

console.log('\n📋 Setup Instructions:');
console.log('1. Make sure MongoDB is running on your system');
console.log('2. Install dependencies: npm install');
console.log('3. Start the application: npm run dev:full');
console.log('4. Open http://localhost:3000 in your browser');
console.log('\n🎉 Setup complete! Happy coding!');
