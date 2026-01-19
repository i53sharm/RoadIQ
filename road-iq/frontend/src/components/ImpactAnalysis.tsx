import { motion } from 'framer-motion'
import { Impact } from '../api/images'
import AnimatedCard from './AnimatedCard'

interface ImpactAnalysisProps {
  impact: Impact | null | undefined
}

const RISK_COLORS = {
  low: 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200',
  medium: 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-200',
  high: 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-200',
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
    <AnimatedCard>
      <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-6">
        Impact & Downsides
      </h2>
      
      <div className="grid grid-cols-1 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Traffic Disruption</h3>
          <motion.span
            className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full border ${
              RISK_COLORS[impact.traffic_disruption as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            {RISK_LABELS[impact.traffic_disruption as keyof typeof RISK_LABELS] || impact.traffic_disruption}
          </motion.span>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Lane Closure Risk</h3>
          <motion.span
            className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full border ${
              RISK_COLORS[impact.lane_closure_risk as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            {RISK_LABELS[impact.lane_closure_risk as keyof typeof RISK_LABELS] || impact.lane_closure_risk}
          </motion.span>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Safety Risk</h3>
          <motion.span
            className={`inline-flex px-4 py-2 text-sm font-semibold rounded-full border ${
              RISK_COLORS[impact.safety_risk as keyof typeof RISK_COLORS] ||
              'bg-gray-100 text-gray-800'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            {RISK_LABELS[impact.safety_risk as keyof typeof RISK_LABELS] || impact.safety_risk}
          </motion.span>
        </motion.div>
      </div>

      {impact.notes && impact.notes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Impact Notes</h3>
          <ul className="space-y-3">
            {impact.notes.map((note, idx) => (
              <motion.li
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + idx * 0.1 }}
                className="border-l-4 border-orange-500 pl-4 py-2 bg-gradient-to-r from-orange-50/50 to-transparent rounded-r-lg"
              >
                <h4 className="font-semibold text-gray-900 mb-1">{note.title}</h4>
                <p className="text-sm text-gray-600">{note.reason}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </AnimatedCard>
  )
}
