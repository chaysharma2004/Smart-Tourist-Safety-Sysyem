# 🚀 How to Run the Tourist Safety System Demo

## Quick Demo (No Installation Required)

Since Node.js might not be installed, I've created a **standalone HTML demo** that you can run immediately!

### Step 1: Open the Demo
1. Navigate to the `tourist-safety-system` folder
2. Double-click on `demo.html`
3. It will open in your default web browser

### Step 2: Explore the Features
The demo includes:
- ✅ **Landing Page** - Beautiful homepage with feature overview
- ✅ **Dashboard Preview** - Live statistics and monitoring interface
- ✅ **Incident Reporting** - Interactive form for reporting incidents
- ✅ **Digital ID Management** - Digital identity card simulation
- ✅ **Responsive Design** - Works on desktop and mobile

## Full Application (Requires Node.js)

If you want to run the complete application with backend functionality:

### Prerequisites
1. **Install Node.js** from [https://nodejs.org/](https://nodejs.org/)
2. **Install MongoDB** or use MongoDB Atlas (cloud)

### Installation Steps
```bash
# 1. Install dependencies
npm install

# 2. Create environment file
npm run setup

# 3. Start MongoDB (if using local)
# Or update .env.local with MongoDB Atlas connection

# 4. Seed sample data (optional)
npm run seed

# 5. Start the application
npm run dev:full
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Demo**: Open `demo.html` in browser

## Features Demonstrated

### 🎯 Core Features
- **User Authentication** - Login/Register system
- **Digital ID** - QR code identity management
- **Incident Reporting** - Real-time incident submission
- **Geo-fencing** - Safety zone monitoring
- **Admin Dashboard** - Complete management interface

### 🛠️ Technical Features
- **Responsive Design** - Mobile-first approach
- **Real-time Updates** - Live data simulation
- **Interactive UI** - Modern, user-friendly interface
- **Security Features** - JWT authentication, data validation

## Troubleshooting

### If demo.html doesn't open:
1. Right-click on `demo.html`
2. Select "Open with" → Choose your web browser
3. Or drag the file into your browser window

### If you want the full application:
1. Install Node.js from the official website
2. Restart your computer after installation
3. Follow the full installation steps above

## Next Steps

1. **Try the Demo** - Open `demo.html` to see the interface
2. **Install Node.js** - For the full application experience
3. **Customize** - Modify the code to add your own features
4. **Deploy** - Host it online for real-world use

---

**The demo is ready to run right now! Just open `demo.html` in your browser! 🎉**
