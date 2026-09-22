import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { GoogleMap, Marker, InfoWindow } from '@react-google-maps/api'
import { mapApi, type MapPoint } from '../api/map'
import GoogleMapsAuthError from './GoogleMapsAuthError'
import { useGoogleMapsAuthError } from '../hooks/useGoogleMapsAuthError'
import { useGoogleMaps } from '../maps/GoogleMapsProvider'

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

// Calculate optimal zoom based on points spread.
const calculateZoom = (points: MapPoint[]): number => {
  if (points.length === 0) return 10
  if (points.length === 1) return 15

  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lon)
  const latDiff = Math.max(...lats) - Math.min(...lats)
  const lngDiff = Math.max(...lngs) - Math.min(...lngs)
  const maxDiff = Math.max(latDiff, lngDiff)

  if (maxDiff > 10) return 4 // Very far apart
  if (maxDiff > 1) return 7 // Far apart
  if (maxDiff > 0.1) return 10 // Moderate distance
  if (maxDiff > 0.01) return 12 // Close together
  return 15 // Very close together
}

const defaultCenter = {
  lat: 40.7128,
  lng: -74.006,
}

export default function LaunchMap() {
  const { isLoaded, apiKey } = useGoogleMaps()
  const authFailed = useGoogleMapsAuthError()
  const { data: points, isLoading } = useQuery({
    queryKey: ['mapPoints'],
    queryFn: () => mapApi.getPoints(),
  })

  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)

  const center = useMemo(() => {
    if (points && points.length > 0) {
      if (points.length === 1) {
        return { lat: points[0].lat, lng: points[0].lon }
      }

      const avgLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length
      const avgLng = points.reduce((sum, p) => sum + p.lon, 0) / points.length
      return { lat: avgLat, lng: avgLng }
    }
    return defaultCenter
  }, [points])

  const mapZoom = useMemo(() => {
    if (!points || points.length === 0) return 10
    return calculateZoom(points)
  }, [points])

  return (
    <div className="w-full h-[60vh] md:h-[70vh] rounded-2xl overflow-hidden bg-gray-900 border border-white/10 shadow-2xl">
      {!apiKey ? (
        <div className="h-full flex items-center justify-center p-6 text-center">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-white">Google Maps API Key Required</h2>
            <p className="mt-3 text-gray-300 text-sm md:text-base">
              Set `VITE_GOOGLE_MAPS_API_KEY` to see the interactive map on the launch page.
            </p>
            <p className="mt-4 text-gray-400 text-xs md:text-sm">
              (The rest of the app will still work.)
            </p>
          </div>
        </div>
      ) : authFailed ? (
        <GoogleMapsAuthError />
      ) : !isLoaded || isLoading ? (
        <div className="h-full flex items-center justify-center p-6">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            <p className="mt-4 text-gray-200">Loading map...</p>
          </div>
        </div>
      ) : (
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={center}
          zoom={mapZoom}
          options={{
            mapTypeControl: true,
            mapTypeControlOptions: {
              position: google.maps.ControlPosition.TOP_RIGHT,
            },
            streetViewControl: false,
            fullscreenControl: false,
          }}
        >
          {(points || []).map((point) => (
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
                    Health Score:{' '}
                    <span className="font-medium text-lg">{selectedPoint.score}/100</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Severity:{' '}
                    <span
                      className={`font-medium capitalize ${
                        selectedPoint.severity === 'high'
                          ? 'text-red-600'
                          : selectedPoint.severity === 'medium'
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }`}
                    >
                      {selectedPoint.severity}
                    </span>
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
      )}
    </div>
  )
}
