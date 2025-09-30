'use client'

import { useState, useEffect } from 'react'
import { MapPin, Plus, Edit, Trash2, Search, Filter } from 'lucide-react'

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
  isActive: boolean
  alertMessage: string
  restrictions: string[]
  contactInfo: {
    name: string
    phone: string
    email: string
  }
  createdBy: {
    name: string
    email: string
  }
  createdAt: string
}

export default function AdminZones() {
  const [zones, setZones] = useState<Zone[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingZone, setEditingZone] = useState<Zone | null>(null)
  const [filters, setFilters] = useState({
    type: '',
    isActive: '',
    search: ''
  })

  useEffect(() => {
    fetchZones()
  }, [filters])

  const fetchZones = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.type) params.append('type', filters.type)
      if (filters.isActive) params.append('isActive', filters.isActive)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/zones?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setZones(data.zones)
      } else {
        throw new Error(data.message || 'Failed to fetch zones')
      }
    } catch (error) {
      console.error('Error fetching zones:', error)
    } finally {
      setLoading(false)
    }
  }

  const createZone = async (zoneData: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(zoneData)
      })

      const data = await response.json()
      
      if (response.ok) {
        fetchZones()
        setShowForm(false)
      } else {
        throw new Error(data.message || 'Failed to create zone')
      }
    } catch (error) {
      console.error('Error creating zone:', error)
    }
  }

  const updateZone = async (zoneId: string, zoneData: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones/${zoneId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(zoneData)
      })

      const data = await response.json()
      
      if (response.ok) {
        fetchZones()
        setEditingZone(null)
      } else {
        throw new Error(data.message || 'Failed to update zone')
      }
    } catch (error) {
      console.error('Error updating zone:', error)
    }
  }

  const deleteZone = async (zoneId: string) => {
    if (!confirm('Are you sure you want to delete this zone?')) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones/${zoneId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        fetchZones()
      } else {
        throw new Error(data.message || 'Failed to delete zone')
      }
    } catch (error) {
      console.error('Error deleting zone:', error)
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

  const filteredZones = zones.filter(zone => {
    const matchesSearch = !filters.search || 
      zone.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      zone.description.toLowerCase().includes(filters.search.toLowerCase())
    
    return matchesSearch
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Zone Management</h2>
          <p className="text-gray-600">Manage safety zones and geo-fencing areas</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Zone</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search zones..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>
          
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="input"
          >
            <option value="">All Types</option>
            <option value="safe">Safe</option>
            <option value="warning">Warning</option>
            <option value="danger">Danger</option>
            <option value="restricted">Restricted</option>
          </select>

          <select
            value={filters.isActive}
            onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
            className="input"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            onClick={() => setFilters({ type: '', isActive: '', search: '' })}
            className="btn btn-secondary flex items-center justify-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredZones.map((zone) => (
          <div key={zone._id} className={`border rounded-lg p-6 ${getZoneTypeColor(zone.type)}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <h3 className="font-semibold text-gray-900">{zone.name}</h3>
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => setEditingZone(zone)}
                  className="p-1 text-gray-600 hover:text-gray-900"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => deleteZone(zone._id)}
                  className="p-1 text-red-600 hover:text-red-900"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">{zone.description}</p>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium capitalize">{zone.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Radius:</span>
                <span className="font-medium">{zone.radius}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${zone.isActive ? 'text-green-600' : 'text-red-600'}`}>
                  {zone.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Center:</span>
                <span className="font-medium text-xs">
                  {zone.center.latitude.toFixed(4)}, {zone.center.longitude.toFixed(4)}
                </span>
              </div>
            </div>

            {zone.alertMessage && (
              <div className="mt-4 p-2 bg-white bg-opacity-50 rounded text-xs">
                <strong>Alert:</strong> {zone.alertMessage}
              </div>
            )}

            {zone.restrictions.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-medium text-gray-700 mb-1">Restrictions:</p>
                <ul className="text-xs space-y-1">
                  {zone.restrictions.map((restriction, i) => (
                    <li key={i}>• {restriction}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 text-xs text-gray-500">
              Created by {zone.createdBy.name} on {new Date(zone.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredZones.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p>No zones found</p>
          {filters.search || filters.type || filters.isActive ? (
            <button
              onClick={() => setFilters({ type: '', isActive: '', search: '' })}
              className="text-primary-600 hover:text-primary-700 mt-2"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      )}

      {/* Zone Form Modal */}
      {(showForm || editingZone) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                {editingZone ? 'Edit Zone' : 'Create New Zone'}
              </h3>

              <form onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                const zoneData = {
                  name: formData.get('name') as string,
                  description: formData.get('description') as string,
                  type: formData.get('type') as string,
                  center: {
                    latitude: parseFloat(formData.get('latitude') as string),
                    longitude: parseFloat(formData.get('longitude') as string)
                  },
                  radius: parseInt(formData.get('radius') as string),
                  alertMessage: formData.get('alertMessage') as string,
                  restrictions: (formData.get('restrictions') as string).split(',').filter(r => r.trim()),
                  contactInfo: {
                    name: formData.get('contactName') as string,
                    phone: formData.get('contactPhone') as string,
                    email: formData.get('contactEmail') as string
                  }
                }

                if (editingZone) {
                  updateZone(editingZone._id, zoneData)
                } else {
                  createZone(zoneData)
                }
              }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Zone Name</label>
                    <input
                      type="text"
                      name="name"
                      defaultValue={editingZone?.name || ''}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Type</label>
                    <select
                      name="type"
                      defaultValue={editingZone?.type || 'safe'}
                      className="input"
                      required
                    >
                      <option value="safe">Safe</option>
                      <option value="warning">Warning</option>
                      <option value="danger">Danger</option>
                      <option value="restricted">Restricted</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    name="description"
                    defaultValue={editingZone?.description || ''}
                    className="input"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="label">Latitude</label>
                    <input
                      type="number"
                      name="latitude"
                      step="any"
                      defaultValue={editingZone?.center.latitude || ''}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Longitude</label>
                    <input
                      type="number"
                      name="longitude"
                      step="any"
                      defaultValue={editingZone?.center.longitude || ''}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">Radius (meters)</label>
                    <input
                      type="number"
                      name="radius"
                      defaultValue={editingZone?.radius || 1000}
                      className="input"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Alert Message</label>
                  <input
                    type="text"
                    name="alertMessage"
                    defaultValue={editingZone?.alertMessage || ''}
                    className="input"
                    placeholder="Message shown when entering this zone"
                  />
                </div>

                <div>
                  <label className="label">Restrictions (comma-separated)</label>
                  <input
                    type="text"
                    name="restrictions"
                    defaultValue={editingZone?.restrictions.join(', ') || ''}
                    className="input"
                    placeholder="no_entry, caution, emergency_only"
                  />
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Contact Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="label">Contact Name</label>
                      <input
                        type="text"
                        name="contactName"
                        defaultValue={editingZone?.contactInfo.name || ''}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="label">Contact Phone</label>
                      <input
                        type="tel"
                        name="contactPhone"
                        defaultValue={editingZone?.contactInfo.phone || ''}
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="label">Contact Email</label>
                      <input
                        type="email"
                        name="contactEmail"
                        defaultValue={editingZone?.contactInfo.email || ''}
                        className="input"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false)
                      setEditingZone(null)
                    }}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    {editingZone ? 'Update Zone' : 'Create Zone'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
