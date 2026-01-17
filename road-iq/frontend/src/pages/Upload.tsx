import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import UploadDropzone from '../components/UploadDropzone'
import { imagesApi } from '../api/images'

export default function Upload() {
  const navigate = useNavigate()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [lat, setLat] = useState<string>('')
  const [lon, setLon] = useState<string>('')
  const [roadName, setRoadName] = useState<string>('')

  const analyzeMutation = useMutation({
    mutationFn: async (file: File) => {
      return imagesApi.analyzeImage(
        file,
        lat ? parseFloat(lat) : undefined,
        lon ? parseFloat(lon) : undefined,
        roadName || undefined
      )
    },
    onSuccess: (data) => {
      navigate(`/analysis/${data.image_id}`)
    },
  })

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
  }

  const handleSubmit = () => {
    if (!selectedFile) return
    analyzeMutation.mutate(selectedFile)
  }

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude.toString())
          setLon(position.coords.longitude.toString())
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }

  return (
    <div className="px-4 py-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Upload Road Image</h1>

        {analyzeMutation.isError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            <p className="font-semibold">Error</p>
            <p className="text-sm">
              {analyzeMutation.error instanceof Error
                ? analyzeMutation.error.message
                : typeof analyzeMutation.error === 'string'
                ? analyzeMutation.error
                : JSON.stringify(analyzeMutation.error)}
            </p>
          </div>
        )}

        <div className="space-y-6">
          <UploadDropzone
            onFileSelect={handleFileSelect}
            disabled={analyzeMutation.isPending}
          />

          {selectedFile && (
            <div className="bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-600">Selected file:</p>
              <p className="font-medium text-gray-900">{selectedFile.name}</p>
            </div>
          )}

          <div className="bg-white rounded-lg shadow p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Optional Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Road Name
              </label>
              <input
                type="text"
                value={roadName}
                onChange={(e) => setRoadName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Main Street"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 40.7128"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={lon}
                  onChange={(e) => setLon(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., -74.0060"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGetLocation}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Use current location
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedFile || analyzeMutation.isPending}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze Image'}
          </button>
        </div>
      </div>
    </div>
  )
}
