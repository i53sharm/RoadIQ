import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface AnimatedScoreProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showProgress?: boolean
}

export default function AnimatedScore({ value, max = 100, size = 'md', showProgress = true }: AnimatedScoreProps) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const duration = 1500
    const steps = 60
    const increment = value / steps
    const stepDuration = duration / steps

    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        setDisplayValue(Math.floor(current))
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [value])

  const sizeClasses = {
    sm: 'text-3xl',
    md: 'text-5xl',
    lg: 'text-7xl',
  }

  const getColor = (val: number) => {
    if (val >= 80) return 'text-green-500'
    if (val >= 50) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getProgressColor = (val: number) => {
    if (val >= 80) return 'bg-green-500'
    if (val >= 50) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-baseline">
        <motion.span
          className={`${sizeClasses[size]} font-bold ${getColor(value)}`}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {displayValue}
        </motion.span>
        <span className="text-2xl text-gray-500 ml-2">/ {max}</span>
      </div>
      {showProgress && (
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className={`h-3 rounded-full ${getProgressColor(value)}`}
            initial={{ width: 0 }}
            animate={{ width: `${value}%` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </div>
      )}
    </div>
  )
}
