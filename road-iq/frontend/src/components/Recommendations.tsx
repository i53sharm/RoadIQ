import { motion } from 'framer-motion'
import { Recommendation } from '../api/images'
import AnimatedCard from './AnimatedCard'

interface RecommendationsProps {
  recommendations: Recommendation[]
}

export default function Recommendations({ recommendations }: RecommendationsProps) {
  if (recommendations.length === 0) {
    return (
      <AnimatedCard hover={false}>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">
          Recommendations
        </h2>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-sm font-medium text-slate-800">Looking good</p>
          <p className="mt-1 text-sm text-slate-500">
            No repair actions suggested for this location right now.
          </p>
        </div>
      </AnimatedCard>
    )
  }

  return (
    <AnimatedCard hover={false}>
      <h2 className="text-lg font-semibold text-slate-900 mb-4">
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
