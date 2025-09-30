'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { User, QrCode, Download, RefreshCw, Shield, Calendar, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DigitalId() {
  const { user, updateProfile } = useAuth()
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsUpdating(true)
    
    try {
      const formData = new FormData(e.currentTarget)
      const data = {
        name: formData.get('name') as string,
        phoneNumber: formData.get('phoneNumber') as string,
        emergencyContact: {
          name: formData.get('emergencyContactName') as string,
          phone: formData.get('emergencyContactPhone') as string,
          relationship: formData.get('emergencyContactRelationship') as string
        }
      }
      
      await updateProfile(data)
    } catch (error) {
      // Error handled by context
    } finally {
      setIsUpdating(false)
    }
  }

  const downloadDigitalId = () => {
    // In a real app, this would generate a PDF or image
    toast.success('Digital ID download started')
  }

  const refreshDigitalId = () => {
    // In a real app, this would regenerate the QR code
    toast.success('Digital ID refreshed')
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Digital Identity</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Digital ID Card */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg p-6 border-2 border-blue-200">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">TouristGuard Digital ID</h3>
              <p className="text-blue-600 font-medium">Verified Identity</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Full Name</p>
                  <p className="font-semibold text-gray-900">{user.name}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Globe className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Nationality</p>
                  <p className="font-semibold text-gray-900">{user.nationality}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">ID Number</p>
                  <p className="font-semibold text-gray-900">{user.idNumber}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Valid Until</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(user.digitalId.expiresAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            {/* QR Code Placeholder */}
            <div className="mt-6 text-center">
              <div className="inline-block bg-white p-4 rounded-lg border-2 border-gray-200">
                <QrCode className="h-16 w-16 text-gray-400" />
                <p className="text-xs text-gray-500 mt-2">QR Code</p>
                <p className="text-xs text-gray-400">{user.digitalId.qrCode}</p>
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={downloadDigitalId}
                className="flex-1 btn btn-primary flex items-center justify-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
              <button
                onClick={refreshDigitalId}
                className="flex-1 btn btn-secondary flex items-center justify-center space-x-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Profile Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
            
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  defaultValue={user.name}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="label">Email Address</label>
                <input
                  type="email"
                  value={user.email}
                  className="input bg-gray-100"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="label">Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  defaultValue={user.phoneNumber || ''}
                  className="input"
                />
              </div>

              <div>
                <label className="label">ID Number</label>
                <input
                  type="text"
                  value={user.idNumber}
                  className="input bg-gray-100"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">ID number cannot be changed</p>
              </div>

              <div>
                <label className="label">Nationality</label>
                <input
                  type="text"
                  value={user.nationality}
                  className="input bg-gray-100"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">Nationality cannot be changed</p>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Emergency Contact</h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="label">Contact Name</label>
                    <input
                      type="text"
                      name="emergencyContactName"
                      defaultValue={user.emergencyContact?.name || ''}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Contact Phone</label>
                    <input
                      type="tel"
                      name="emergencyContactPhone"
                      defaultValue={user.emergencyContact?.phone || ''}
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Relationship</label>
                    <select
                      name="emergencyContactRelationship"
                      defaultValue={user.emergencyContact?.relationship || ''}
                      className="input"
                    >
                      <option value="">Select relationship</option>
                      <option value="parent">Parent</option>
                      <option value="spouse">Spouse</option>
                      <option value="sibling">Sibling</option>
                      <option value="friend">Friend</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full btn btn-primary flex items-center justify-center"
              >
                {isUpdating ? (
                  <div className="spinner"></div>
                ) : (
                  'Update Profile'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Security Information */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-900 mb-2">Verification Status</h4>
            <p className="text-green-700 text-sm">Your digital ID is verified and active</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Encryption</h4>
            <p className="text-blue-700 text-sm">All data is encrypted and secure</p>
          </div>
        </div>
      </div>
    </div>
  )
}
