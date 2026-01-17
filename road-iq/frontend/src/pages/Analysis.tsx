import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import ImageOverlay from '../components/ImageOverlay'
import ScoreCard from '../components/ScoreCard'
import Recommendations from '../components/Recommendations'
import ImpactAnalysis from '../components/ImpactAnalysis'
import { imagesApi } from '../api/images'

export default function Analysis() {
  const { imageId } = useParams<{ imageId: string }>()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['image', imageId],
    queryFn: () => imagesApi.getImage(imageId!),
    enabled: !!imageId,
  })

  if (isLoading) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading analysis...</p>
          </div>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            <p className="font-semibold">Error</p>
            <p className="text-sm">
              {error instanceof Error ? error.message : 'Failed to load analysis'}
            </p>
          </div>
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
        <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Image with Detections</h2>
              <div className="flex justify-center">
                <ImageOverlay
                  imageUrl={data.image_url}
                  detections={data.detections}
                  width={data.width}
                  height={data.height}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <ScoreCard result={data.result} />
            <Recommendations recommendations={data.result.recommendations} />
            <ImpactAnalysis impact={data.result.impact} />
          </div>
        </div>
      </div>
    </div>
  )
}
