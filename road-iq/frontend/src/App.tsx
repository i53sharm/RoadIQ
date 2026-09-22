import { Routes, Route, Outlet } from 'react-router-dom'
import Home from './pages/Home'
import Upload from './pages/Upload'
import Analysis from './pages/Analysis'
import Dashboard from './pages/Dashboard'
import StreetView from './pages/StreetView'
import Layout from './components/Layout'

function LayoutWrapper() {
  return <Layout><Outlet /></Layout>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Street View is full-screen, no Layout wrapper */}
      <Route path="/streetview" element={<StreetView />} />
      {/* Other pages use Layout */}
      <Route element={<LayoutWrapper />}>
        <Route path="/upload" element={<Upload />} />
        <Route path="/analysis/:imageId" element={<Analysis />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  )
}

export default App
