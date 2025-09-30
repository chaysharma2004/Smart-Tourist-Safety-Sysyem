Tourist Safety System (MVP)

Tech stack
- Frontend: Next.js (App Router, TypeScript, React)
- Backend: Node.js/Express (TypeScript)
- Database: MongoDB (Mongoose)

Features
- JWT auth: signup/login/logout
- Digital ID: profile with name, email, ID number
- Incident reporting: type, description, location
- Geo-fencing: define safe/unsafe zones; client alerts when entering unsafe zones
- Admin dashboard: view/manage incidents and zones

Monorepo structure
```
tourist-safety-system/
  backend/
  frontend/
  .env.example
  README.md
```

Prerequisites
- Node.js 18+
- MongoDB running locally or MongoDB Atlas connection string

Quick start
1) Clone/open this folder `tourist-safety-system`
2) Copy envs
```
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
3) Install dependencies
```
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```
4) Run services
```
# Terminal A (backend)
cd backend
npm run dev

# Terminal B (frontend)
cd frontend
npm run dev
```
5) Open the app at http://localhost:3000

Environment variables
- Root `.env`
```
# Not required by code, placeholder for shared values
```

- Backend `backend/.env`
```
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/tourist_safety
JWT_SECRET=replace-with-a-long-random-secret
CORS_ORIGIN=http://localhost:3000
```

- Frontend `frontend/.env.local`
```
NEXT_PUBLIC_API_BASE=http://localhost:4000
```

Accounts
- Register a user at /register.
- To mark a user as admin, set `role` to `admin` directly in the database for that user.

Notes
- This is an MVP with minimal styling and clear separation for future scaling.
- Replace `JWT_SECRET` in production and use HTTPS.

# Tourist Safety Monitoring System

A comprehensive AI-powered tourist safety monitoring system with real-time geo-fencing, incident reporting, and digital identity management. Built with Next.js, Node.js, Express, and MongoDB.

## 🚀 Features

### Core Features
- **User Authentication**: Secure JWT-based authentication with signup/login/logout
- **Digital ID Management**: Unique digital identity with QR code verification
- **Incident Reporting**: Real-time incident reporting with location tracking
- **Geo-fencing**: Smart virtual boundaries with zone alerts and monitoring
- **Admin Dashboard**: Comprehensive admin panel for managing users, incidents, and zones
- **Real-time Monitoring**: Live safety status and location tracking

### Technical Features
- **Responsive Design**: Mobile-first UI with Tailwind CSS
- **Type Safety**: Full TypeScript implementation
- **Database Integration**: MongoDB with Mongoose ODM
- **RESTful API**: Express.js backend with comprehensive endpoints
- **Security**: Password hashing, JWT tokens, and input validation
- **Scalable Architecture**: Modular design for easy feature expansion

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **React Hook Form** - Form handling and validation
- **React Hot Toast** - Notification system
- **Lucide React** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher)
- **npm** or **yarn** package manager

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd tourist-safety-system
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies (if not already installed)
cd server
npm install
cd ..
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/tourist-safety

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration
PORT=5000
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Map Configuration (Optional)
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token-here
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows
net start MongoDB
```

### 5. Run the Application

#### Option 1: Run Both Frontend and Backend (Recommended)

```bash
npm run dev:full
```

This will start both the Next.js frontend (port 3000) and Express backend (port 5000) simultaneously.

#### Option 2: Run Separately

Terminal 1 - Backend:
```bash
npm run server
```

Terminal 2 - Frontend:
```bash
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## 📁 Project Structure

```
tourist-safety-system/
├── app/                          # Next.js App Router
│   ├── admin/                   # Admin dashboard pages
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
├── components/                   # React components
│   ├── admin/                   # Admin-specific components
│   ├── auth/                    # Authentication components
│   ├── Dashboard.tsx            # Main dashboard
│   ├── DigitalId.tsx            # Digital ID management
│   ├── GeoFencing.tsx           # Geo-fencing component
│   ├── IncidentReporting.tsx    # Incident reporting
│   ├── LandingPage.tsx          # Landing page
│   └── MyIncidents.tsx          # User incidents view
├── contexts/                     # React contexts
│   └── AuthContext.tsx          # Authentication context
├── server/                       # Express backend
│   ├── middleware/              # Custom middleware
│   ├── models/                  # MongoDB models
│   ├── routes/                  # API routes
│   └── index.js                 # Server entry point
├── package.json                 # Dependencies and scripts
├── tailwind.config.js           # Tailwind configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # This file
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/location` - Update user location
- `POST /api/auth/logout` - User logout

### Incidents
- `POST /api/incidents` - Create incident report
- `GET /api/incidents/my-incidents` - Get user's incidents
- `GET /api/incidents/:id` - Get specific incident
- `PUT /api/incidents/:id/status` - Update incident status
- `POST /api/incidents/:id/witnesses` - Add witness to incident
- `GET /api/incidents/nearby/:lat/:lng` - Get nearby incidents

### Zones
- `GET /api/zones` - Get all zones
- `GET /api/zones/nearby/:lat/:lng` - Get nearby zones
- `POST /api/zones/check-location` - Check location against zones
- `POST /api/zones` - Create zone (admin)
- `PUT /api/zones/:id` - Update zone (admin)
- `DELETE /api/zones/:id` - Delete zone (admin)

### Admin
- `GET /api/admin/incidents` - Get all incidents (admin)
- `GET /api/admin/incidents/stats` - Get incident statistics
- `PUT /api/admin/incidents/:id` - Update incident (admin)
- `GET /api/admin/users` - Get all users (admin)
- `PUT /api/admin/users/:id/status` - Update user status (admin)
- `GET /api/admin/zones` - Get all zones (admin)
- `GET /api/admin/dashboard` - Get dashboard statistics

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  idNumber: String (unique),
  nationality: String,
  phoneNumber: String,
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  isAdmin: Boolean,
  isActive: Boolean,
  lastLocation: {
    latitude: Number,
    longitude: Number,
    timestamp: Date
  },
  digitalId: {
    qrCode: String,
    verificationCode: String,
    issuedAt: Date,
    expiresAt: Date
  }
}
```

### Incident Model
```javascript
{
  reporter: ObjectId (User),
  type: String (enum),
  title: String,
  description: String,
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    city: String,
    country: String
  },
  severity: String (enum),
  status: String (enum),
  priority: String (enum),
  assignedTo: ObjectId (User),
  attachments: [Object],
  witnesses: [Object],
  resolution: Object,
  isEmergency: Boolean,
  tags: [String]
}
```

### Zone Model
```javascript
{
  name: String,
  description: String,
  type: String (enum),
  center: {
    latitude: Number,
    longitude: Number
  },
  radius: Number,
  isActive: Boolean,
  alertMessage: String,
  restrictions: [String],
  contactInfo: Object,
  createdBy: ObjectId (User)
}
```

## 🔐 Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for secure cross-origin requests
- **Admin Authorization**: Role-based access control
- **Location Privacy**: Optional location sharing with user consent

## 🚀 Deployment

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tourist-safety
JWT_SECRET=your-production-jwt-secret
PORT=5000
NEXT_PUBLIC_API_URL=https://your-api-domain.com/api
NEXT_PUBLIC_MAPBOX_TOKEN=your-mapbox-token
```

### Deployment Steps

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Set up MongoDB Atlas** or your preferred MongoDB hosting

3. **Deploy backend** to your preferred hosting service (Heroku, AWS, DigitalOcean, etc.)

4. **Deploy frontend** to Vercel, Netlify, or your preferred hosting service

5. **Update environment variables** in your hosting platform

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Digital ID generation and display
- [ ] Incident reporting with location
- [ ] Geo-fencing zone detection
- [ ] Admin dashboard functionality
- [ ] User management (admin)
- [ ] Zone management (admin)
- [ ] Mobile responsiveness

### API Testing

Use tools like Postman or curl to test API endpoints:

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test user registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","idNumber":"12345","nationality":"USA"}'
```

## 🔧 Customization

### Adding New Features

1. **Database Models**: Add new Mongoose schemas in `server/models/`
2. **API Routes**: Create new route files in `server/routes/`
3. **Frontend Components**: Add React components in `components/`
4. **Pages**: Create new pages in `app/` directory

### Styling Customization

- Modify `tailwind.config.js` for theme customization
- Update `app/globals.css` for global styles
- Use Tailwind utility classes for component styling

## 📱 Mobile Support

The application is fully responsive and optimized for mobile devices:
- Touch-friendly interface
- Mobile-optimized forms
- Responsive navigation
- GPS location access
- Mobile-specific features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Future Enhancements

- **Real-time Notifications**: WebSocket integration for live updates
- **Mobile App**: React Native or Flutter mobile application
- **AI Integration**: Machine learning for threat detection
- **Blockchain**: Digital ID verification on blockchain
- **Multi-language**: Internationalization support
- **Advanced Analytics**: Detailed reporting and insights
- **Integration APIs**: Third-party service integrations

## 📊 Performance Considerations

- **Database Indexing**: Optimized queries with proper indexing
- **Caching**: Implement Redis for session and data caching
- **CDN**: Use CDN for static assets
- **Image Optimization**: Optimize images for web delivery
- **Code Splitting**: Lazy load components for better performance

---

**Built with ❤️ for tourist safety and security**