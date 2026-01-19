import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import ImageOverlay from '../components/ImageOverlay'
import ScoreCard from '../components/ScoreCard'
import Recommendations from '../components/Recommendations'
import ImpactAnalysis from '../components/ImpactAnalysis'
import AnimatedCard from '../components/AnimatedCard'
import { imagesApi } from '../api/images'

export default function Analysis() {
  const { imageId } = useParams<{ imageId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['image', imageId],
    queryFn: () => imagesApi.getImage(imageId!),
    enabled: !!imageId,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => imagesApi.deleteImage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['images'] })
      navigate('/dashboard')
    },
  })

  const handleDelete = async () => {
    if (!imageId) return
    
    if (window.confirm('Are you sure you want to delete this analysis? This action cannot be undone.')) {
      try {
        await deleteMutation.mutateAsync(imageId)
      } catch (error) {
        alert('Failed to delete image. Please try again.')
      }
    }
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <motion.div
              className="inline-block rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            />
            <p className="mt-4 text-gray-600 font-medium">Loading analysis...</p>
          </div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-200 text-red-800 px-6 py-4 rounded-xl shadow-lg"
          >
            <p className="font-semibold text-lg">Error</p>
            <p className="text-sm mt-1">
              {error instanceof Error ? error.message : 'Failed to load analysis'}
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  if (!data) {
    return null
  }

  return (
    <div className="px-4 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div
          className="flex justify-between items-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-gray-900 bg-clip-text text-transparent">
            Analysis Results
          </h1>
          <motion.button
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            whileHover={!deleteMutation.isPending ? { scale: 1.05 } : {}}
            whileTap={!deleteMutation.isPending ? { scale: 0.95 } : {}}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Analysis'}
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AnimatedCard>
              <h2 className="text-xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Image with Detections
              </h2>
              <div className="flex justify-center">
                <ImageOverlay
                  imageUrl={data.image_url}
                  detections={data.detections}
                  width={data.width}
                  height={data.height}
                />
              </div>
            </AnimatedCard>
          </motion.div>

          <div className="space-y-6">
            <ScoreCard result={data.result} />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Recommendations recommendations={data.result.recommendations} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <ImpactAnalysis impact={data.result.impact} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
