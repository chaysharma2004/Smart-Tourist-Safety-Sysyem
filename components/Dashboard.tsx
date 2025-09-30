'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { 
  Shield, 
  MapPin, 
  AlertTriangle, 
  User, 
  LogOut, 
  Plus,
  Bell,
  Settings
} from 'lucide-react'
import DigitalId from './DigitalId'
import IncidentReporting from './IncidentReporting'
import GeoFencing from './GeoFencing'
import MyIncidents from './MyIncidents'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setLocation({ latitude, longitude })
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'digital-id', label: 'Digital ID', icon: User },
    { id: 'incident-reporting', label: 'Report Incident', icon: AlertTriangle },
    { id: 'geo-fencing', label: 'Safety Zones', icon: MapPin },
    { id: 'my-incidents', label: 'My Reports', icon: Bell },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">TouristGuard</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, <span className="font-medium">{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Navigation</h3>
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Location Status */}
            {location && (
              <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Location</h3>
                <div className="text-sm text-gray-600">
                  <p>Lat: {location.latitude.toFixed(6)}</p>
                  <p>Lng: {location.longitude.toFixed(6)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Safety Dashboard</h2>
                  <p className="text-gray-600 mb-6">
                    Monitor your safety status and access all safety features from this dashboard.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <Shield className="h-8 w-8 text-green-600" />
                        <div className="ml-3">
                          <h3 className="text-lg font-semibold text-green-900">Safety Status</h3>
                          <p className="text-green-700">All systems operational</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <MapPin className="h-8 w-8 text-blue-600" />
                        <div className="ml-3">
                          <h3 className="text-lg font-semibold text-blue-900">Location</h3>
                          <p className="text-blue-700">
                            {location ? 'GPS Active' : 'Location not available'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <Bell className="h-8 w-8 text-yellow-600" />
                        <div className="ml-3">
                          <h3 className="text-lg font-semibold text-yellow-900">Alerts</h3>
                          <p className="text-yellow-700">No active alerts</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => setActiveTab('incident-reporting')}
                        className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                        <div className="text-left">
                          <h4 className="font-semibold text-red-900">Report Incident</h4>
                          <p className="text-red-700 text-sm">Report a safety incident</p>
                        </div>
                      </button>

                      <button
                        onClick={() => setActiveTab('geo-fencing')}
                        className="flex items-center space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <MapPin className="h-6 w-6 text-blue-600" />
                        <div className="text-left">
                          <h4 className="font-semibold text-blue-900">Check Zones</h4>
                          <p className="text-blue-700 text-sm">View safety zones</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'digital-id' && <DigitalId />}
            {activeTab === 'incident-reporting' && <IncidentReporting />}
            {activeTab === 'geo-fencing' && <GeoFencing />}
            {activeTab === 'my-incidents' && <MyIncidents />}
          </div>
        </div>
      </div>
    </div>
  )
}
