import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { imagesApi } from '../api/images'

const SEVERITY_COLORS = {
  low: 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200',
  medium: 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-200',
  high: 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-200',
}

export default function Dashboard() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['images'],
    queryFn: () => imagesApi.listImages(50, 0),
  })

  // Cool entrance animation
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 10,
      },
    },
  }

  const deleteMutation = useMutation({
    mutationFn: (imageId: string) => imagesApi.deleteImage(imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['images'] })
    },
  })

  const handleDelete = async (imageId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (window.confirm('Are you sure you want to delete this analysis?')) {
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
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <motion.div
              className="inline-block rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            />
            <p className="mt-4 text-gray-600 font-medium">Loading images...</p>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="px-4 py-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div variants={itemVariants}>
          <motion.h1 
            className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-gray-900 bg-clip-text text-transparent mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, type: 'spring' }}
          >
            Dashboard
          </motion.h1>
        </motion.div>

        {data && data.images.length > 0 ? (
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm shadow-xl rounded-xl overflow-hidden border border-gray-200/50"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 table-fixed">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[25%]">
                      Filename
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[12%]">
                      Uploaded
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[10%]">
                      Score
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[12%]">
                      Severity
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[18%]">
                      Location
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-[12%]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <AnimatePresence>
                    {data.images.map((image, index) => (
                      <motion.tr
                        key={image.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ backgroundColor: 'rgba(249, 250, 251, 1)', scale: 1.01 }}
                        className="transition-colors"
                      >
                        <td className="px-4 py-4 text-sm font-medium text-gray-900 truncate" title={image.original_filename}>
                          {image.original_filename}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(image.uploaded_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {image.score !== null && image.score !== undefined ? (
                            <span className="text-sm font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                              {image.score}/100
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {image.severity ? (
                            <motion.span
                              className={`px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full border ${
                                SEVERITY_COLORS[image.severity as keyof typeof SEVERITY_COLORS] ||
                                'bg-gray-100 text-gray-800'
                              }`}
                              whileHover={{ scale: 1.1 }}
                            >
                              {image.severity.toUpperCase()}
                            </motion.span>
                          ) : (
                            <span className="text-gray-400 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                          {image.lat && image.lon
                            ? `${image.lat.toFixed(4)}, ${image.lon.toFixed(4)}`
                            : <span className="text-gray-400">N/A</span>}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center gap-3">
                            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                              <Link
                                to={`/analysis/${image.id}`}
                                className="text-blue-600 hover:text-blue-800 font-semibold"
                              >
                                View
                              </Link>
                            </motion.div>
                            <motion.button
                              type="button"
                              onClick={(e) => handleDelete(image.id, e)}
                              disabled={deleteMutation.isPending}
                              className="text-red-600 hover:text-red-800 text-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-50 transition-colors"
                              title="Delete this analysis"
                              whileHover={{ scale: 1.2, rotate: 90 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              ×
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          <motion.div
            variants={itemVariants}
            className="bg-white/80 backdrop-blur-sm rounded-xl shadow-xl p-12 text-center border border-gray-200/50"
          >
            <p className="text-gray-600 text-lg mb-4">No images analyzed yet.</p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/" className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all">
                Upload your first image
              </Link>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}
