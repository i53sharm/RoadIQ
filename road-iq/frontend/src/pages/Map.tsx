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

export default function Map() {
  const { data: points, isLoading } = useQuery({
    queryKey: ['mapPoints'],
    queryFn: () => mapApi.getPoints(),
  })

  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null)

  const center = useMemo(() => {
    if (points && points.length > 0) {
      return {
        lat: points[0].lat,
        lng: points[0].lon,
      }
    }
    return defaultCenter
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

  return (
    <div className="px-4 py-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Road Condition Map</h1>

        {points && points.length > 0 ? (
          <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={center}
              zoom={12}
            >
              {points.map((point) => (
                <Marker
                  key={point.image_id}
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
                  <div className="p-2">
                    <h3 className="font-semibold text-gray-900 mb-2">Road Analysis</h3>
                    <p className="text-sm text-gray-600">
                      Score: <span className="font-medium">{selectedPoint.score}/100</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Severity: <span className="font-medium">{selectedPoint.severity}</span>
                    </p>
                    <Link
                      to={`/analysis/${selectedPoint.image_id}`}
                      className="mt-2 inline-block text-sm text-blue-600 hover:text-blue-800"
                    >
                      View Details →
                    </Link>
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </LoadScript>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500">No geotagged images available.</p>
            <p className="text-sm text-gray-400 mt-2">
              Upload images with location data to see them on the map.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
