import { AnalysisResult } from '../api/images'

interface ScoreCardProps {
  result: AnalysisResult
}

const SEVERITY_COLORS = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

export default function ScoreCard({ result }: ScoreCardProps) {
  const severityColor = SEVERITY_COLORS[result.severity as keyof typeof SEVERITY_COLORS] || 'bg-gray-100 text-gray-800'

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">Road Health Score</h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${severityColor}`}>
          {result.severity.toUpperCase()}
        </span>
      </div>
      
      <div className="mb-6">
        <div className="flex items-baseline">
          <span className="text-5xl font-bold text-gray-900">{result.score}</span>
          <span className="text-2xl text-gray-500 ml-2">/ 100</span>
        </div>
        <div className="mt-2 w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full ${
              result.score >= 80 ? 'bg-green-500' : result.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${result.score}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{result.counts.pothole}</div>
          <div className="text-sm text-gray-600">Potholes</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600">{result.counts.crack}</div>
          <div className="text-sm text-gray-600">Cracks</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{result.counts.patch}</div>
          <div className="text-sm text-gray-600">Patches</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{result.counts.lane_fade}</div>
          <div className="text-sm text-gray-600">Lane Fade</div>
        </div>
      </div>
    </div>
  )
}
