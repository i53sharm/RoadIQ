import { motion } from 'framer-motion'
import { AnalysisResult } from '../api/images'
import AnimatedScore from './AnimatedScore'
import AnimatedCard from './AnimatedCard'

interface ScoreCardProps {
  result: AnalysisResult
}

const SEVERITY_COLORS = {
  low: 'bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200',
  medium: 'bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-200',
  high: 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-red-200',
}

export default function ScoreCard({ result }: ScoreCardProps) {
  const severityColor = SEVERITY_COLORS[result.severity as keyof typeof SEVERITY_COLORS] || 'bg-gray-100 text-gray-800'

  return (
    <AnimatedCard className="bg-gradient-to-br from-white to-gray-50 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <motion.h2 
          className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          Road Health Score
        </motion.h2>
        <motion.span 
          className={`px-4 py-1.5 rounded-full text-xs font-semibold border ${severityColor} shadow-sm`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
        >
          {result.severity.toUpperCase()}
        </motion.span>
      </div>
      
      <div className="mb-8">
        <AnimatedScore value={result.score} size="md" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="text-3xl font-bold text-red-600 mb-1">{result.counts.pothole}</div>
          <div className="text-sm font-medium text-red-700">Potholes</div>
        </motion.div>
        <motion.div 
          className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="text-3xl font-bold text-orange-600 mb-1">{result.counts.crack}</div>
          <div className="text-sm font-medium text-orange-700">Cracks</div>
        </motion.div>
      </div>
    </AnimatedCard>
  )
}
