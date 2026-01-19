import { motion } from 'framer-motion'
import { Recommendation } from '../api/images'
import AnimatedCard from './AnimatedCard'

interface RecommendationsProps {
  recommendations: Recommendation[]
}

export default function Recommendations({ recommendations }: RecommendationsProps) {
  if (recommendations.length === 0) {
    return (
      <AnimatedCard>
        <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
          Recommendations
        </h2>
        <p className="text-gray-500">No specific recommendations at this time.</p>
      </AnimatedCard>
    )
  }

  return (
    <AnimatedCard>
      <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-6">
        Recommendations
      </h2>
      <ul className="space-y-4">
        {recommendations.map((rec, idx) => (
          <motion.li
            key={idx}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="border-l-4 border-blue-500 pl-4 py-2 bg-gradient-to-r from-blue-50/50 to-transparent rounded-r-lg"
          >
            <h3 className="font-semibold text-gray-900 mb-1">{rec.title}</h3>
            <p className="text-sm text-gray-600">{rec.reason}</p>
          </motion.li>
        ))}
      </ul>
    </AnimatedCard>
  )
}
