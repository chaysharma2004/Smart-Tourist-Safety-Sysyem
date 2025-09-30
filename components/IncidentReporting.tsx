'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/contexts/AuthContext'
import { 
  AlertTriangle, 
  MapPin, 
  Camera, 
  FileText, 
  Users,
  Send,
  Loader
} from 'lucide-react'
import toast from 'react-hot-toast'

interface IncidentFormData {
  type: string
  title: string
  description: string
  severity: string
  priority: string
  isEmergency: boolean
  witnesses: Array<{
    name: string
    contact: string
    statement: string
  }>
  tags: string[]
}

export default function IncidentReporting() {
  const { user, updateLocation } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [witnesses, setWitnesses] = useState<Array<{ name: string; contact: string; statement: string }>>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<IncidentFormData>({
    defaultValues: {
      type: '',
      title: '',
      description: '',
      severity: 'medium',
      priority: 'medium',
      isEmergency: false,
      witnesses: [],
      tags: []
    }
  })

  const isEmergency = watch('isEmergency')

  useEffect(() => {
    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setCurrentLocation({ latitude, longitude })
          updateLocation(latitude, longitude)
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Unable to get your location. Please enable location services.')
        }
      )
    }
  }, [updateLocation])

  const addWitness = () => {
    setWitnesses([...witnesses, { name: '', contact: '', statement: '' }])
  }

  const removeWitness = (index: number) => {
    setWitnesses(witnesses.filter((_, i) => i !== index))
  }

  const updateWitness = (index: number, field: string, value: string) => {
    const updated = witnesses.map((witness, i) => 
      i === index ? { ...witness, [field]: value } : witness
    )
    setWitnesses(updated)
  }

  const onSubmit = async (data: IncidentFormData) => {
    if (!currentLocation) {
      toast.error('Location is required to report an incident')
      return
    }

    setIsSubmitting(true)
    
    try {
      const incidentData = {
        ...data,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          address: 'Current location', // In a real app, you'd reverse geocode this
          city: 'Unknown',
          country: 'Unknown'
        },
        witnesses: witnesses.filter(w => w.name && w.contact)
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/incidents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(incidentData)
      })

      const result = await response.json()

      if (response.ok) {
        toast.success('Incident reported successfully!')
        // Reset form
        setWitnesses([])
        setValue('type', '')
        setValue('title', '')
        setValue('description', '')
        setValue('severity', 'medium')
        setValue('priority', 'medium')
        setValue('isEmergency', false)
        setValue('tags', [])
      } else {
        throw new Error(result.message || 'Failed to report incident')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to report incident')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center space-x-3 mb-6">
          <AlertTriangle className="h-8 w-8 text-red-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Report Safety Incident</h2>
            <p className="text-gray-600">Report any safety concerns or incidents you encounter</p>
          </div>
        </div>

        {/* Emergency Alert */}
        {isEmergency && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-red-900">Emergency Alert</h3>
                <p className="text-sm text-red-700">
                  This incident has been marked as an emergency and will be prioritized for immediate response.
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Incident Type and Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Incident Type *</label>
              <select
                {...register('type', { required: 'Incident type is required' })}
                className="input"
              >
                <option value="">Select incident type</option>
                <option value="theft">Theft</option>
                <option value="assault">Assault</option>
                <option value="medical">Medical Emergency</option>
                <option value="lost">Lost/Stolen Items</option>
                <option value="harassment">Harassment</option>
                <option value="accident">Accident</option>
                <option value="other">Other</option>
              </select>
              {errors.type && (
                <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
              )}
            </div>

            <div>
              <label className="label">Title *</label>
              <input
                type="text"
                {...register('title', { 
                  required: 'Title is required',
                  minLength: {
                    value: 5,
                    message: 'Title must be at least 5 characters'
                  }
                })}
                className="input"
                placeholder="Brief description of the incident"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label">Description *</label>
            <textarea
              {...register('description', { 
                required: 'Description is required',
                minLength: {
                  value: 20,
                  message: 'Description must be at least 20 characters'
                }
              })}
              rows={4}
              className="input"
              placeholder="Provide detailed information about what happened, when, and where..."
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Severity and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Severity</label>
              <select {...register('severity')} className="input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="label">Priority</label>
              <select {...register('priority')} className="input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Emergency Checkbox */}
          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('isEmergency')}
              className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
            />
            <label className="ml-2 text-sm text-gray-900">
              This is an emergency requiring immediate response
            </label>
          </div>

          {/* Location Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="h-5 w-5 text-gray-600" />
              <h3 className="font-medium text-gray-900">Location Information</h3>
            </div>
            {currentLocation ? (
              <div className="text-sm text-gray-600">
                <p>Latitude: {currentLocation.latitude.toFixed(6)}</p>
                <p>Longitude: {currentLocation.longitude.toFixed(6)}</p>
                <p className="text-green-600">✓ Location automatically detected</p>
              </div>
            ) : (
              <p className="text-red-600 text-sm">⚠️ Location not available. Please enable location services.</p>
            )}
          </div>

          {/* Witnesses */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-gray-900">Witnesses (Optional)</h3>
              <button
                type="button"
                onClick={addWitness}
                className="btn btn-secondary text-sm flex items-center space-x-2"
              >
                <Users className="h-4 w-4" />
                <span>Add Witness</span>
              </button>
            </div>

            {witnesses.map((witness, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Witness {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeWitness(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Name</label>
                    <input
                      type="text"
                      value={witness.name}
                      onChange={(e) => updateWitness(index, 'name', e.target.value)}
                      className="input"
                      placeholder="Witness name"
                    />
                  </div>
                  <div>
                    <label className="label">Contact</label>
                    <input
                      type="text"
                      value={witness.contact}
                      onChange={(e) => updateWitness(index, 'contact', e.target.value)}
                      className="input"
                      placeholder="Phone or email"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="label">Statement</label>
                  <textarea
                    value={witness.statement}
                    onChange={(e) => updateWitness(index, 'statement', e.target.value)}
                    rows={3}
                    className="input"
                    placeholder="Witness statement (optional)"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.history.back()}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !currentLocation}
              className="btn btn-primary flex items-center space-x-2"
            >
              {isSubmitting ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{isEmergency ? 'Report Emergency' : 'Submit Report'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
