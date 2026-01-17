import { Impact } from '../api/images'

interface ImpactAnalysisProps {
  impact: Impact | null | undefined
}

const RISK_COLORS = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

const RISK_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export default function ImpactAnalysis({ impact }: ImpactAnalysisProps) {
  if (!impact) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Impact & Downsides</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Traffic Disruption</h3>
          <span
            className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
              RISK_COLORS[impact.traffic_disruption as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
          >
            {RISK_LABELS[impact.traffic_disruption as keyof typeof RISK_LABELS] || impact.traffic_disruption}
          </span>
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Lane Closure Risk</h3>
          <span
            className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
              RISK_COLORS[impact.lane_closure_risk as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
          >
            {RISK_LABELS[impact.lane_closure_risk as keyof typeof RISK_LABELS] || impact.lane_closure_risk}
          </span>
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Safety Risk</h3>
          <span
            className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
              RISK_COLORS[impact.safety_risk as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
          >
            {RISK_LABELS[impact.safety_risk as keyof typeof RISK_LABELS] || impact.safety_risk}
          </span>
        </div>
      </div>

      {impact.notes && impact.notes.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Impact Notes</h3>
          <ul className="space-y-3">
            {impact.notes.map((note, idx) => (
              <li key={idx} className="border-l-4 border-orange-500 pl-4">
                <h4 className="font-semibold text-gray-900">{note.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{note.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
