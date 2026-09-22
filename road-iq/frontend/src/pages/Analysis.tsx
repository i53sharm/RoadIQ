import { Link, useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import ImageOverlay from '../components/ImageOverlay'
import ScoreCard from '../components/ScoreCard'
import Recommendations from '../components/Recommendations'
import ImpactAnalysis from '../components/ImpactAnalysis'
import AnimatedCard from '../components/AnimatedCard'
import { imagesApi } from '../api/images'

const DETECTION_LEGEND = [
  { key: 'pothole', label: 'Pothole', color: 'bg-red-500' },
  { key: 'crack', label: 'Crack', color: 'bg-orange-500' },
  { key: 'patch', label: 'Patch', color: 'bg-amber-400' },
  { key: 'lane_fade', label: 'Lane fade', color: 'bg-sky-500' },
]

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

    if (
      window.confirm(
        'Are you sure you want to delete this analysis? This action cannot be undone.'
      )
    ) {
      try {
        await deleteMutation.mutateAsync(imageId)
      } catch {
        alert('Failed to delete image. Please try again.')
      }
    }
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto text-center py-16">
          <motion.div
            className="inline-block rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          />
          <p className="mt-4 text-gray-600 font-medium">Loading analysis...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-800">
            <p className="font-semibold text-lg">Could not load analysis</p>
            <p className="text-sm mt-1">
              {error instanceof Error ? error.message : 'Failed to load analysis'}
            </p>
            <Link
              to="/dashboard"
              className="inline-block mt-4 text-sm font-medium text-red-700 underline"
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!data || !imageId) {
    return null
  }

  const detectionCount = data.detections.length
  const imageUrl = imagesApi.getImageFile(imageId)

  return (
    <div className="px-4 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div
          className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <Link
              to="/dashboard"
              className="text-sm font-medium text-slate-500 hover:text-blue-600 transition"
            >
              ← Back to dashboard
            </Link>
            <h1 className="mt-2 text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              Analysis Results
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-500">
              Score {data.result.score}/100 · {detectionCount} detection
              {detectionCount === 1 ? '' : 's'} found
            </p>
          </div>
          <motion.button
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="self-start px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold shadow-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            whileHover={!deleteMutation.isPending ? { scale: 1.02 } : {}}
            whileTap={!deleteMutation.isPending ? { scale: 0.98 } : {}}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete Analysis'}
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <motion.div
            className="lg:col-span-2 space-y-4"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <AnimatedCard className="overflow-hidden p-4 md:p-5" hover={false}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">
                  Analyzed image
                </h2>
                <div className="flex flex-wrap gap-2">
                  {DETECTION_LEGEND.map((item) => (
                    <span
                      key={item.key}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <span className={`h-2 w-2 rounded-full ${item.color}`} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <ImageOverlay
                imageUrl={imageUrl}
                detections={data.detections}
                width={data.width}
                height={data.height}
              />

              {detectionCount === 0 && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <p className="text-sm font-medium text-emerald-900">
                    No damage detections in this view
                  </p>
                  <p className="mt-1 text-sm text-emerald-800/80">
                    The model did not find potholes or cracks in the analyzed frame.
                  </p>
                </div>
              )}
            </AnimatedCard>
          </motion.div>

          <div className="space-y-4">
            <ScoreCard result={data.result} />
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Recommendations recommendations={data.result.recommendations} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ImpactAnalysis impact={data.result.impact} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
