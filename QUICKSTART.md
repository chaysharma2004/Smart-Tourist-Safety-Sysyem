# 🚀 Quick Start Guide

Get the Tourist Safety System up and running in 5 minutes!

## Prerequisites

- Node.js (v18+)
- MongoDB (running locally or MongoDB Atlas)
- Git

## 1. Installation

```bash
# Clone and navigate to project
git clone <repository-url>
cd tourist-safety-system

# Install dependencies
npm install
```

## 2. Environment Setup

```bash
# Run setup script (creates .env.local)
npm run setup

# Or manually create .env.local with:
# MONGODB_URI=mongodb://localhost:27017/tourist-safety
# JWT_SECRET=your-super-secret-jwt-key
# PORT=5000
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 3. Start MongoDB

**Local MongoDB:**
```bash
# macOS
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

**MongoDB Atlas:**
- Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
- Update `MONGODB_URI` in `.env.local` with your connection string

## 4. Seed Sample Data (Optional)

```bash
# Create sample users and zones
npm run seed
```

This creates:
- Admin user: `admin@touristguard.com` / `admin123`
- Regular user: `john@example.com` / `password123`
- Sample safety zones

## 5. Start the Application

```bash
# Start both frontend and backend
npm run dev:full
```

## 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 🎯 Test the Features

### As a Regular User:
1. Register a new account or login with `john@example.com` / `password123`
2. View your Digital ID
3. Report an incident
4. Check safety zones
5. View your incident reports

### As an Admin:
1. Login with `admin@touristguard.com` / `admin123`
2. Access admin dashboard
3. Manage users, incidents, and zones
4. View system statistics

## 🔧 Troubleshooting

**MongoDB Connection Issues:**
- Ensure MongoDB is running
- Check connection string in `.env.local`
- Verify MongoDB version compatibility

**Port Already in Use:**
- Change `PORT` in `.env.local`
- Kill existing processes: `lsof -ti:3000 | xargs kill -9`

**Module Not Found:**
- Run `npm install` again
- Clear node_modules: `rm -rf node_modules && npm install`

## 📱 Mobile Testing

The app is fully responsive. Test on mobile by:
1. Opening http://localhost:3000 on your phone
2. Using browser dev tools mobile view
3. Testing GPS location features

## 🚀 Next Steps

- Customize the UI in `components/`
- Add new features in `server/routes/`
- Modify database schemas in `server/models/`
- Deploy to production

## 📚 Full Documentation

See [README.md](./README.md) for complete documentation.

---

**Need help?** Check the troubleshooting section or create an issue!
