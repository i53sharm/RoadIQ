import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

export const APP_NAV_LINKS = [
  { path: '/streetview', label: 'Street View' },
  { path: '/upload', label: 'Upload' },
  { path: '/dashboard', label: 'Dashboard' },
] as const

interface AppNavProps {
  /** Dark glass bar for map pages; light for content pages */
  variant?: 'dark' | 'light'
}

export default function AppNav({ variant = 'dark' }: AppNavProps) {
  const location = useLocation()
  const isDark = variant === 'dark'

  return (
    <nav
      className={`sticky top-0 z-50 border-b backdrop-blur-xl ${
        isDark
          ? 'bg-slate-950/80 border-white/10'
          : 'bg-white/85 border-slate-200/80 shadow-sm'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6 sm:gap-10">
          <Link to="/streetview" className="shrink-0 group">
            <span
              className={`text-xl font-semibold tracking-tight transition-opacity group-hover:opacity-90 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Road
              <span className={isDark ? 'text-sky-400' : 'text-sky-600'}>IQ</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            {APP_NAV_LINKS.map((link) => {
              const active = location.pathname === link.path
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? isDark
                        ? 'text-white'
                        : 'text-slate-900'
                      : isDark
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="appNavActive"
                      className={`absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full ${
                        isDark ? 'bg-sky-400' : 'bg-sky-600'
                      }`}
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>
        </div>

        {/* Compact mobile nav */}
        <div className="flex items-center gap-1 sm:hidden">
          {APP_NAV_LINKS.map((link) => {
            const active = location.pathname === link.path
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? isDark
                      ? 'bg-white/10 text-white'
                      : 'bg-slate-100 text-slate-900'
                    : isDark
                      ? 'text-slate-400'
                      : 'text-slate-500'
                }`}
              >
                {link.label.split(' ')[0]}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
