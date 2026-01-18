import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api'
import { mapApi, MapPoint } from '../api/map'

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

const mapContainerStyle = {
  width: '100%',
  height: '600px',
}

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060,
}

const getMarkerColor = (severity: string) => {
  switch (severity) {
    case 'low':
      return 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
    case 'medium':
      return 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
    case 'high':
      return 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
    default:
      return 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
  }
}

// Calculate optimal zoom based on points spread
const calculateZoom = (points: MapPoint[]): number => {
  if (points.length === 0) return 10
  if (points.length === 1) return 15
  
  // Find bounds
  const lats = points.map(p => p.lat)
  const lngs = points.map(p => p.lon)
  const latDiff = Math.max(...lats) - Math.min(...lats)
  const lngDiff = Math.max(...lngs) - Math.min(...lngs)
  const maxDiff = Math.max(latDiff, lngDiff)
  
  // Zoom based on spread (lower zoom = wider view)
  if (maxDiff > 10) return 4   // Very far apart (different countries)
  if (maxDiff > 1) return 7    // Far apart (different states/provinces)
  if (maxDiff > 0.1) return 10 // Moderate distance (different cities)
  if (maxDiff > 0.01) return 12 // Close together (same city)
  return 15 // Very close together
}

export default function Map() {
  const { data: points, isLoading } = useQuery({
    queryKey: ['mapPoints'],
    queryFn: () => mapApi.getPoints(),
  })

  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)

  // Calculate center point (average of all points)
  const center = useMemo(() => {
    if (points && points.length > 0) {
      if (points.length === 1) {
        return {
          lat: points[0].lat,
          lng: points[0].lon,
        }
      }
      // Calculate average center for multiple points
      const avgLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length
      const avgLng = points.reduce((sum, p) => sum + p.lon, 0) / points.length
      return {
        lat: avgLat,
        lng: avgLng,
      }
    }
    return defaultCenter
  }, [points])
  
  // Calculate optimal zoom
  const mapZoom = useMemo(() => {
    if (!points || points.length === 0) return 10
    return calculateZoom(points)
  }, [points])

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
            <p className="font-semibold">Google Maps API Key Required</p>
            <p className="text-sm mt-1">
              Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables to use the map view.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading map...</p>
        </div>
      </div>
    )
  }

  // Calculate statistics
  const stats = useMemo(() => {
    if (!points) return null
    return {
      total: points.length,
      low: points.filter(p => p.severity === 'low').length,
      medium: points.filter(p => p.severity === 'medium').length,
      high: points.filter(p => p.severity === 'high').length,
      avgScore: Math.round(points.reduce((sum, p) => sum + p.score, 0) / points.length) || 0,
    }
  }, [points])

  return (
    <div className="px-4 py-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Road Condition Map</h1>
          <p className="text-gray-600 mb-4">
            Visualize all analyzed road locations on an interactive map. Click markers to view detailed analysis results.
          </p>

          {/* Statistics */}
          {stats && stats.total > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-900">{stats.total}</div>
                <div className="text-sm text-blue-700">Total Locations</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-900">{stats.low}</div>
                <div className="text-sm text-green-700">Low Severity</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-yellow-900">{stats.medium}</div>
                <div className="text-sm text-yellow-700">Medium Severity</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-900">{stats.high}</div>
                <div className="text-sm text-red-700">High Severity</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.avgScore}</div>
                <div className="text-sm text-gray-700">Avg Score</div>
              </div>
            </div>
          )}

          {/* Legend */}
          {points && points.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Legend</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <img src="http://maps.google.com/mapfiles/ms/icons/green-dot.png" alt="Low severity" className="w-5 h-5" />
                  <span className="text-gray-600">Low Severity (Score 80-100)</span>
                </div>
                <div className="flex items-center gap-2">
                  <img src="http://maps.google.com/mapfiles/ms/icons/yellow-dot.png" alt="Medium severity" className="w-5 h-5" />
                  <span className="text-gray-600">Medium Severity (Score 50-79)</span>
                </div>
                <div className="flex items-center gap-2">
                  <img src="http://maps.google.com/mapfiles/ms/icons/red-dot.png" alt="High severity" className="w-5 h-5" />
                  <span className="text-gray-600">High Severity (Score 0-49)</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {points && points.length > 0 ? (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ minHeight: '600px' }}>
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={center}
                zoom={mapZoom}
              >
                {points.map((point) => (
                  <Marker
                    key={String(point.image_id)}
                    position={{ lat: point.lat, lng: point.lon }}
                    icon={getMarkerColor(point.severity)}
                    onClick={() => setSelectedPoint(point)}
                  />
                ))}

                {selectedPoint && (
                  <InfoWindow
                    position={{ lat: selectedPoint.lat, lng: selectedPoint.lon }}
                    onCloseClick={() => setSelectedPoint(null)}
                  >
                    <div className="p-3 max-w-xs">
                      <h3 className="font-semibold text-gray-900 mb-2">Road Analysis</h3>
                      <div className="space-y-1 mb-3">
                        <p className="text-sm text-gray-600">
                          Health Score: <span className="font-medium text-lg">{selectedPoint.score}/100</span>
                        </p>
                        <p className="text-sm text-gray-600">
                          Severity: <span className={`font-medium capitalize ${
                            selectedPoint.severity === 'high' ? 'text-red-600' :
                            selectedPoint.severity === 'medium' ? 'text-yellow-600' :
                            'text-green-600'
                          }`}>{selectedPoint.severity}</span>
                        </p>
                      </div>
                      <Link
                        to={`/analysis/${selectedPoint.image_id}`}
                        className="inline-block mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                      >
                        View Full Analysis →
                      </Link>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🗺️</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Road Data on Map</h3>
              <p className="text-gray-500 mb-4">
                The map will display all your analyzed road locations once you upload images with location data.
              </p>
              <div className="bg-gray-50 rounded-lg p-4 text-left text-sm text-gray-600 mt-6">
                <p className="font-semibold mb-2">To see markers on the map:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Upload images with GPS location (use the "Get Location" button)</li>
                  <li>Or use Street View analysis (which includes location)</li>
                  <li>Each analyzed location will appear as a colored marker</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
