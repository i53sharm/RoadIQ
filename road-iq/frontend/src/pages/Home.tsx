import { useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import LaunchMap from '../components/LaunchMap'

export default function Home() {
  const navigate = useNavigate()
  const featuresRef = useRef<HTMLElement | null>(null)

  const features = useMemo(
    () => [
      {
        title: 'Upload road images',
        description:
          'Add Street View imagery (or your own photos) and optionally include location details.',
      },
      {
        title: 'Instant road health score',
        description:
          'Get pothole/crack insights and severity classification powered by ML.',
      },
      {
        title: 'Explore results on the map',
        description:
          'See analyzed locations as markers and jump straight to full analysis pages.',
      },
      {
        title: 'Street View workflow',
        description:
          'Pick an intersection on the map to open Street View, then analyze immediately.',
      },
    ],
    []
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Launch hero: interactive map */}
      <div className="max-w-7xl mx-auto px-4 pt-6 md:pt-10 pb-10">
        <div className="relative">
          <LaunchMap />

          {/* Copy overlay on top of the map */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="px-4 py-6 md:px-8 md:py-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-md md:max-w-lg rounded-2xl bg-slate-950/75 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40 px-5 py-5 md:px-7 md:py-6"
              >
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
                  RoadIQ
                </h1>
                <p className="mt-2 text-base md:text-lg font-medium text-sky-100/95">
                  AI-powered road condition analysis.
                </p>
                <p className="mt-3 text-sm md:text-base leading-relaxed text-slate-200/90">
                  Launch directly into an interactive map of analyzed locations,
                  then explore the app features below.
                </p>
              </motion.div>
            </div>

            <div className="absolute left-0 right-0 bottom-8 flex justify-center px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="pointer-events-auto"
              >
                <button
                  onClick={() => navigate('/streetview')}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-lg font-semibold rounded-xl shadow-2xl hover:shadow-blue-500/50 transition-all"
                >
                  Enter App
                </button>

                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={() => featuresRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="px-6 py-2 rounded-lg bg-white/10 text-white border border-white/15 hover:bg-white/15 transition"
                  >
                    Explore Features
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <section
        ref={(el) => {
          featuresRef.current = el
        }}
        className="pb-20 pt-6 md:pt-0"
      >
        <div className="max-w-7xl mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-white"
          >
            Features
          </motion.h2>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl shadow-black/10"
              >
                <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-gray-300">{f.description}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  )
}
