import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import UploadDropzone from '../components/UploadDropzone'
import AnimatedCard from '../components/AnimatedCard'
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
  const analyzeError = analyzeMutation.error as unknown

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
        <motion.h1 
          className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-gray-900 bg-clip-text text-transparent mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Upload Road Image
        </motion.h1>

        <AnimatePresence>
          {analyzeMutation.isError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 text-red-800 px-4 py-3 rounded-lg shadow-lg"
            >
              <p className="font-semibold">Error</p>
              <p className="text-sm">
                {analyzeError instanceof Error
                  ? analyzeError.message
                  : typeof analyzeError === 'string'
                    ? analyzeError
                    : JSON.stringify(analyzeError)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <UploadDropzone
              onFileSelect={handleFileSelect}
              disabled={analyzeMutation.isPending}
            />
          </motion.div>

          <AnimatePresence>
            {selectedFile && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl shadow-lg p-4"
              >
                <div className="flex items-center space-x-3">
                  <motion.div
                    className="w-3 h-3 bg-green-500 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                  <div>
                    <p className="text-sm font-medium text-green-800">Selected file:</p>
                    <p className="font-semibold text-gray-900">{selectedFile.name}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatedCard delay={0.2}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Optional Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Road Name
                </label>
                <input
                  type="text"
                  value={roadName}
                  onChange={(e) => setRoadName(e.target.value)}
                  className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="e.g., Main Street"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="e.g., 40.7128"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={lon}
                    onChange={(e) => setLon(e.target.value)}
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    placeholder="e.g., -74.0060"
                  />
                </div>
              </div>

              <motion.button
                type="button"
                onClick={handleGetLocation}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>📍</span>
                <span>Use current location</span>
              </motion.button>
            </div>
          </AnimatedCard>

          <motion.button
            onClick={handleSubmit}
            disabled={!selectedFile || analyzeMutation.isPending}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
            whileHover={!analyzeMutation.isPending && selectedFile ? { scale: 1.02 } : {}}
            whileTap={!analyzeMutation.isPending && selectedFile ? { scale: 0.98 } : {}}
          >
            {analyzeMutation.isPending ? (
              <span className="flex items-center justify-center space-x-2">
                <motion.div
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                />
                <span>Analyzing...</span>
              </span>
            ) : (
              'Analyze Image'
            )}
          </motion.button>
        </div>
      </div>
    </div>
  )
}
