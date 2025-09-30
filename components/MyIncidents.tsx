'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  MapPin,
  Calendar,
  Filter,
  Search
} from 'lucide-react'
import toast from 'react-hot-toast'

interface Incident {
  _id: string
  type: string
  title: string
  description: string
  location: {
    latitude: number
    longitude: number
    address?: string
    city?: string
    country?: string
  }
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'reported' | 'investigating' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  isEmergency: boolean
  createdAt: string
  updatedAt: string
  assignedTo?: {
    name: string
    email: string
  }
  resolution?: {
    description: string
    resolvedBy: {
      name: string
      email: string
    }
    resolvedAt: string
  }
  witnesses: Array<{
    name: string
    contact: string
    statement: string
  }>
  tags: string[]
}

export default function MyIncidents() {
  const { user } = useAuth()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null)
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    search: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchIncidents()
  }, [filters, currentPage])

  const fetchIncidents = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10'
      })
      
      if (filters.status) params.append('status', filters.status)
      if (filters.type) params.append('type', filters.type)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/incidents/my-incidents?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      const data = await response.json()
      
      if (response.ok) {
        setIncidents(data.incidents)
        setTotalPages(data.totalPages)
      } else {
        throw new Error(data.message || 'Failed to fetch incidents')
      }
    } catch (error) {
      console.error('Error fetching incidents:', error)
      toast.error('Failed to load incidents')
    } finally {
      setLoading(false)
    }
  }

  const updateIncidentStatus = async (incidentId: string, status: string, resolutionDescription?: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/incidents/${incidentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          status,
          resolutionDescription 
        })
      })

      const data = await response.json()
      
      if (response.ok) {
        toast.success('Incident status updated successfully')
        fetchIncidents()
        setSelectedIncident(null)
      } else {
        throw new Error(data.message || 'Failed to update incident')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update incident')
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'reported':
        return <Clock className="h-4 w-4" />
      case 'investigating':
        return <AlertTriangle className="h-4 w-4" />
      case 'resolved':
        return <CheckCircle className="h-4 w-4" />
      case 'closed':
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reported':
        return 'status-reported'
      case 'investigating':
        return 'status-investigating'
      case 'resolved':
        return 'status-resolved'
      case 'closed':
        return 'status-closed'
      default:
        return 'status-reported'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'severity-low'
      case 'medium':
        return 'severity-medium'
      case 'high':
        return 'severity-high'
      case 'critical':
        return 'severity-critical'
      default:
        return 'severity-medium'
    }
  }

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = !filters.search || 
      incident.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      incident.description.toLowerCase().includes(filters.search.toLowerCase())
    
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
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-8 w-8 text-blue-600" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">My Incident Reports</h2>
              <p className="text-gray-600">View and manage your safety incident reports</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search incidents..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input pl-10"
            />
          </div>
          
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input"
          >
            <option value="">All Status</option>
            <option value="reported">Reported</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="input"
          >
            <option value="">All Types</option>
            <option value="theft">Theft</option>
            <option value="assault">Assault</option>
            <option value="medical">Medical</option>
            <option value="lost">Lost Items</option>
            <option value="harassment">Harassment</option>
            <option value="accident">Accident</option>
            <option value="other">Other</option>
          </select>

          <button
            onClick={() => setFilters({ status: '', type: '', search: '' })}
            className="btn btn-secondary flex items-center justify-center space-x-2"
          >
            <Filter className="h-4 w-4" />
            <span>Clear</span>
          </button>
        </div>

        {/* Incidents List */}
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No incidents found</p>
            {filters.search || filters.status || filters.type ? (
              <button
                onClick={() => setFilters({ status: '', type: '', search: '' })}
                className="text-primary-600 hover:text-primary-700 mt-2"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredIncidents.map((incident) => (
              <div key={incident._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{incident.title}</h3>
                      {incident.isEmergency && (
                        <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                          EMERGENCY
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{incident.description}</p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(incident.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{incident.location.city || 'Unknown Location'}</span>
                      </div>
                      <span className="capitalize">{incident.type}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 ml-4">
                    <div className="text-right">
                      <div className={`status-badge ${getStatusColor(incident.status)} flex items-center space-x-1`}>
                        {getStatusIcon(incident.status)}
                        <span className="capitalize">{incident.status}</span>
                      </div>
                      <div className={`status-badge ${getSeverityColor(incident.severity)} mt-1`}>
                        {incident.severity}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setSelectedIncident(incident)}
                      className="btn btn-secondary text-sm flex items-center space-x-1"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-2 mt-6">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{selectedIncident.title}</h3>
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Status</label>
                    <div className={`status-badge ${getStatusColor(selectedIncident.status)} inline-flex items-center space-x-1 mt-1`}>
                      {getStatusIcon(selectedIncident.status)}
                      <span className="capitalize">{selectedIncident.status}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Severity</label>
                    <div className={`status-badge ${getSeverityColor(selectedIncident.severity)} mt-1`}>
                      {selectedIncident.severity}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Description</label>
                  <p className="text-gray-900 mt-1">{selectedIncident.description}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <p className="text-gray-900 mt-1">
                    {selectedIncident.location.address || 
                     `${selectedIncident.location.latitude.toFixed(6)}, ${selectedIncident.location.longitude.toFixed(6)}`}
                  </p>
                </div>

                {selectedIncident.witnesses.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Witnesses</label>
                    <div className="mt-1 space-y-2">
                      {selectedIncident.witnesses.map((witness, index) => (
                        <div key={index} className="bg-gray-50 rounded p-3">
                          <p className="font-medium">{witness.name}</p>
                          <p className="text-sm text-gray-600">{witness.contact}</p>
                          {witness.statement && (
                            <p className="text-sm text-gray-700 mt-1">{witness.statement}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedIncident.resolution && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Resolution</label>
                    <div className="bg-green-50 border border-green-200 rounded p-3 mt-1">
                      <p className="text-gray-900">{selectedIncident.resolution.description}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Resolved by {selectedIncident.resolution.resolvedBy.name} on{' '}
                        {new Date(selectedIncident.resolution.resolvedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}

                {/* Status Update Actions */}
                {selectedIncident.status === 'reported' && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-3">Update Status</h4>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => updateIncidentStatus(selectedIncident._id, 'resolved', 'Resolved by reporter')}
                        className="btn btn-success text-sm"
                      >
                        Mark as Resolved
                      </button>
                      <button
                        onClick={() => updateIncidentStatus(selectedIncident._id, 'closed')}
                        className="btn btn-secondary text-sm"
                      >
                        Close Report
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
