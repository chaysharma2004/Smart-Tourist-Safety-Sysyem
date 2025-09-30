'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { MapPin, AlertTriangle, Shield, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

interface Zone {
  _id: string
  name: string
  description: string
  type: 'safe' | 'warning' | 'danger' | 'restricted'
  center: {
    latitude: number
    longitude: number
  }
  radius: number
  alertMessage: string
  restrictions: string[]
  contactInfo: {
    name: string
    phone: string
    email: string
  }
}

interface LocationAlert {
  zoneId: string
  zoneName: string
  zoneType: string
  alertMessage: string
  restrictions: string[]
  contactInfo: {
    name: string
    phone: string
    email: string
  }
}

export default function GeoFencing() {
  const { user, updateLocation } = useAuth()
  const [zones, setZones] = useState<Zone[]>([])
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [alerts, setAlerts] = useState<LocationAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [showMap, setShowMap] = useState(false)

  useEffect(() => {
    fetchZones()
    getCurrentLocation()
  }, [])

  const fetchZones = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones`)
      const data = await response.json()
      
      if (response.ok) {
        setZones(data.zones)
      } else {
        throw new Error(data.message || 'Failed to fetch zones')
      }
    } catch (error) {
      console.error('Error fetching zones:', error)
      toast.error('Failed to load safety zones')
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setCurrentLocation({ latitude, longitude })
          updateLocation(latitude, longitude)
          checkLocationAlerts(latitude, longitude)
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Unable to get your location. Please enable location services.')
        }
      )
    }
  }

  const checkLocationAlerts = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones/check-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ latitude, longitude })
      })

      const data = await response.json()
      
      if (response.ok) {
        setAlerts(data.alerts || [])
        
        if (data.alerts && data.alerts.length > 0) {
          data.alerts.forEach((alert: LocationAlert) => {
            toast.error(`Zone Alert: ${alert.alertMessage}`, {
              duration: 10000,
              icon: '⚠️'
            })
          })
        }
      }
    } catch (error) {
      console.error('Error checking location alerts:', error)
    }
  }

  const getZoneTypeColor = (type: string) => {
    switch (type) {
      case 'safe':
        return 'zone-safe'
      case 'warning':
        return 'zone-warning'
      case 'danger':
        return 'zone-danger'
      case 'restricted':
        return 'zone-restricted'
      default:
        return 'zone-safe'
    }
  }

  const getZoneTypeIcon = (type: string) => {
    switch (type) {
      case 'safe':
        return <Shield className="h-5 w-5" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />
      case 'danger':
        return <AlertTriangle className="h-5 w-5" />
      case 'restricted':
        return <AlertTriangle className="h-5 w-5" />
      default:
        return <Shield className="h-5 w-5" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <MapPin className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Safety Zones</h2>
              <p className="text-gray-600">Monitor your location and safety zone status</p>
            </div>
          </div>
          <button
            onClick={() => setShowMap(!showMap)}
            className="btn btn-secondary flex items-center space-x-2"
          >
            {showMap ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>{showMap ? 'Hide Map' : 'Show Map'}</span>
          </button>
        </div>

        {/* Current Location Status */}
        {currentLocation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              <h3 className="font-medium text-blue-900">Current Location</h3>
            </div>
            <div className="text-sm text-blue-700">
              <p>Latitude: {currentLocation.latitude.toFixed(6)}</p>
              <p>Longitude: {currentLocation.longitude.toFixed(6)}</p>
            </div>
            <button
              onClick={getCurrentLocation}
              className="mt-2 text-sm text-blue-600 hover:text-blue-700 underline"
            >
              Refresh Location
            </button>
          </div>
        )}

        {/* Active Alerts */}
        {alerts.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Alerts</h3>
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-red-900">{alert.zoneName}</h4>
                      <p className="text-red-700 text-sm mt-1">{alert.alertMessage}</p>
                      {alert.restrictions.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-red-800">Restrictions:</p>
                          <ul className="text-xs text-red-700 mt-1">
                            {alert.restrictions.map((restriction, i) => (
                              <li key={i}>• {restriction}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {alert.contactInfo && (
                        <div className="mt-2 text-xs text-red-700">
                          <p>Contact: {alert.contactInfo.name} - {alert.contactInfo.phone}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Zones List */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Safety Zones</h3>
          
          {zones.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>No safety zones available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {zones.map((zone) => (
                <div key={zone._id} className={`border rounded-lg p-4 ${getZoneTypeColor(zone.type)}`}>
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {getZoneTypeIcon(zone.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{zone.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{zone.description}</p>
                      
                      <div className="mt-3 text-xs">
                        <p><strong>Type:</strong> {zone.type.charAt(0).toUpperCase() + zone.type.slice(1)}</p>
                        <p><strong>Radius:</strong> {zone.radius}m</p>
                        <p><strong>Center:</strong> {zone.center.latitude.toFixed(4)}, {zone.center.longitude.toFixed(4)}</p>
                      </div>

                      {zone.alertMessage && (
                        <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                          <strong>Alert:</strong> {zone.alertMessage}
                        </div>
                      )}

                      {zone.restrictions.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium">Restrictions:</p>
                          <ul className="text-xs mt-1">
                            {zone.restrictions.map((restriction, i) => (
                              <li key={i}>• {restriction}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {zone.contactInfo && (
                        <div className="mt-2 text-xs">
                          <p><strong>Contact:</strong> {zone.contactInfo.name}</p>
                          <p><strong>Phone:</strong> {zone.contactInfo.phone}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map Placeholder */}
        {showMap && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Interactive Map</h3>
            <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Interactive map would be displayed here</p>
                <p className="text-sm">Integration with Leaflet/Mapbox for real-time zone visualization</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Safety Tips */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Safety Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-900 mb-2">Safe Zones</h4>
            <p className="text-green-700 text-sm">
              These areas are monitored and considered safe for tourists. Emergency services are readily available.
            </p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-900 mb-2">Warning Zones</h4>
            <p className="text-yellow-700 text-sm">
              Exercise caution in these areas. Stay alert and follow local safety guidelines.
            </p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="font-semibold text-red-900 mb-2">Danger Zones</h4>
            <p className="text-red-700 text-sm">
              Avoid these areas if possible. If you must enter, take extra precautions and inform others.
            </p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h4 className="font-semibold text-purple-900 mb-2">Restricted Zones</h4>
            <p className="text-purple-700 text-sm">
              Entry may be prohibited or require special authorization. Check local regulations.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
