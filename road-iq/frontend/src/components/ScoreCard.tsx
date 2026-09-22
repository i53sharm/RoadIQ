import { motion } from 'framer-motion'
import { AnalysisResult } from '../api/images'
import AnimatedScore from './AnimatedScore'
import AnimatedCard from './AnimatedCard'

interface ScoreCardProps {
  result: AnalysisResult
}

const SEVERITY_META = {
  low: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    label: 'Low damage',
    hint: 'Road condition looks healthy',
  },
  medium: {
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    label: 'Medium damage',
    hint: 'Some maintenance may be needed',
  },
  high: {
    badge: 'bg-red-100 text-red-800 border-red-200',
    label: 'High damage',
    hint: 'Priority repair recommended',
  },
}

export default function ScoreCard({ result }: ScoreCardProps) {
  const severity =
    SEVERITY_META[result.severity as keyof typeof SEVERITY_META] || {
      badge: 'bg-gray-100 text-gray-800 border-gray-200',
      label: result.severity,
      hint: '',
    }

  return (
    <AnimatedCard className="bg-white border border-slate-100" hover={false}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Road Health Score</h2>
          {severity.hint && (
            <p className="mt-1 text-sm text-slate-500">{severity.hint}</p>
          )}
        </div>
        <motion.span
          className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border ${severity.badge}`}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {severity.label}
        </motion.span>
      </div>

      <div className="mb-6 mt-4">
        <AnimatedScore value={result.score} size="md" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-4 text-center">
          <div className="text-2xl font-bold text-red-600">{result.counts.pothole}</div>
          <div className="mt-1 text-xs font-medium uppercase tracking-wide text-red-700/80">
            Potholes
          </div>
        </div>
        <div className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-4 text-center">
          <div className="text-2xl font-bold text-orange-600">{result.counts.crack}</div>
          <div className="mt-1 text-xs font-medium uppercase tracking-wide text-orange-700/80">
            Cracks
          </div>
        </div>
      </div>
    </AnimatedCard>
  )
}
