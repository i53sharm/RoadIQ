import { ReactNode } from 'react'
import PageTransition from './PageTransition'
import AppNav from './AppNav'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/40 to-slate-50">
      <AppNav variant="light" />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  )
}
