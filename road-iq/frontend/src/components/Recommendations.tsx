import { Recommendation } from '../api/images'

interface RecommendationsProps {
  recommendations: Recommendation[]
}

export default function Recommendations({ recommendations }: RecommendationsProps) {
  if (recommendations.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recommendations</h2>
        <p className="text-gray-500">No specific recommendations at this time.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Recommendations</h2>
      <ul className="space-y-4">
        {recommendations.map((rec, idx) => (
          <li key={idx} className="border-l-4 border-blue-500 pl-4">
            <h3 className="font-semibold text-gray-900">{rec.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
