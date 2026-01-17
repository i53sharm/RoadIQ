import { Routes, Route } from 'react-router-dom'
import Upload from './pages/Upload'
import Analysis from './pages/Analysis'
import Dashboard from './pages/Dashboard'
import Map from './pages/Map'
import StreetView from './pages/StreetView'
import Layout from './components/Layout'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Upload />} />
        <Route path="/analysis/:imageId" element={<Analysis />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/map" element={<Map />} />
        <Route path="/streetview" element={<StreetView />} />
      </Routes>
    </Layout>
  )
}

export default App
