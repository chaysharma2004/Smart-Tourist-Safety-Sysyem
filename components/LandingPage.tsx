'use client'

import { useState } from 'react'
import { Shield, MapPin, AlertTriangle, Users, Globe, Smartphone } from 'lucide-react'
import LoginForm from './auth/LoginForm'
import RegisterForm from './auth/RegisterForm'

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(true)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">TouristGuard</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowLogin(true)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  showLogin ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setShowLogin(false)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  !showLogin ? 'bg-primary-600 text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Register
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Features */}
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-6">
              Smart Tourist Safety Monitoring & Incident Response System
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Advanced AI-powered platform using geo-fencing and real-time monitoring to ensure tourist safety worldwide.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <Shield className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI-Powered Monitoring</h3>
                  <p className="text-gray-600 text-sm">Continuous safety analysis and threat detection</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <MapPin className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Geo-fencing Technology</h3>
                  <p className="text-gray-600 text-sm">Smart virtual boundaries and location alerts</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Real-time Response</h3>
                  <p className="text-gray-600 text-sm">Instant incident detection and emergency response</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <Users className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Digital Identity</h3>
                  <p className="text-gray-600 text-sm">Secure digital ID management and verification</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <Globe className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Global Coverage</h3>
                  <p className="text-gray-600 text-sm">Worldwide monitoring network and partnerships</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <Smartphone className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Mobile Integration</h3>
                  <p className="text-gray-600 text-sm">Seamless mobile app with GPS tracking</p>
                </div>
              </div>
            </div>

            <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
              <h4 className="font-semibold text-primary-900 mb-2">Key Features:</h4>
              <ul className="text-sm text-primary-800 space-y-1">
                <li>• Real-time safety monitoring and alerts</li>
                <li>• Incident reporting with location tracking</li>
                <li>• Geo-fencing with safe/unsafe zone detection</li>
                <li>• Digital ID with QR code verification</li>
                <li>• Admin dashboard for incident management</li>
                <li>• Emergency response system</li>
              </ul>
            </div>
          </div>

          {/* Right side - Auth Forms */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            {showLogin ? (
              <LoginForm onSwitchToRegister={() => setShowLogin(false)} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setShowLogin(true)} />
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-primary-400" />
              <span className="ml-2 text-lg font-semibold">TouristGuard</span>
            </div>
            <p className="text-gray-400">
              Powered by AI, Geo-fencing & Blockchain Technology
            </p>
            <p className="text-sm text-gray-500 mt-2">
              © 2024 TouristGuard. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
