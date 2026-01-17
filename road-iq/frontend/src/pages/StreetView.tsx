import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { LoadScript, GoogleMap, Autocomplete } from '@react-google-maps/api'
import { streetviewApi, StreetViewRequest } from '../api/streetview'

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

const mapContainerStyle = {
  width: '100%',
  height: '600px',
}

const streetViewContainerStyle = {
  width: '100%',
  height: '600px',
}

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060,
}

export default function StreetView() {
  const navigate = useNavigate()
  const [position, setPosition] = useState(defaultCenter)
  const [heading, setHeading] = useState(0)
  const [pitch, setPitch] = useState(0)
  const [fov, setFov] = useState(90)
  const [showStreetView, setShowStreetView] = useState(false)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [streetViewService, setStreetViewService] = useState<google.maps.StreetViewService | null>(null)
  const [panorama, setPanorama] = useState<google.maps.StreetViewPanorama | null>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
  const streetViewDivRef = useRef<HTMLDivElement>(null)

  const analyzeMutation = useMutation({
    mutationFn: async (request: StreetViewRequest) => {
      return streetviewApi.analyzeStreetView(request)
    },
    onSuccess: (data) => {
      navigate(`/analysis/${data.image_id}`)
    },
  })

  const onPlaceChanged = useCallback(() => {
    if (autocompleteRef.current) {
      const place = autocompleteRef.current.getPlace()
      if (place.geometry?.location) {
        const lat = place.geometry.location.lat()
        const lng = place.geometry.location.lng()
        setPosition({ lat, lng })
        if (map) {
          map.setCenter({ lat, lng })
          map.setZoom(15)
        }
        // Update panorama position if Street View is open
        if (panorama) {
          panorama.setPosition({ lat, lng })
        }
      }
    }
  }, [map, streetViewService, panorama])

  const onLoadAutocomplete = useCallback((autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete
  }, [])

  const onMapLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance)
    const svService = new google.maps.StreetViewService()
    setStreetViewService(svService)
    
    // Add click listener to map
    mapInstance.addListener('click', (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        const lat = e.latLng.lat()
        const lng = e.latLng.lng()
        setPosition({ lat, lng })
        if (panorama) {
          panorama.setPosition({ lat, lng })
        }
      }
    })
  }, [panorama])

  // Initialize Street View panorama when showStreetView becomes true
  useEffect(() => {
    if (showStreetView && streetViewDivRef.current && typeof window !== 'undefined' && window.google?.maps) {
      const panoramaInstance = new window.google.maps.StreetViewPanorama(streetViewDivRef.current, {
        position,
        pov: {
          heading,
          pitch,
        },
        zoom: 1,
      })
      
      setPanorama(panoramaInstance)
      
      // Listen for position changes
      const positionListener = panoramaInstance.addListener('position_changed', () => {
        const pos = panoramaInstance.getPosition()
        if (pos) {
          setPosition({ lat: pos.lat(), lng: pos.lng() })
        }
      })
      
      // Listen for POV changes
      const povListener = panoramaInstance.addListener('pov_changed', () => {
        const pov = panoramaInstance.getPov()
        setHeading(pov.heading)
        setPitch(pov.pitch)
      })
      
      return () => {
        // Cleanup
        if (positionListener) window.google.maps.event.removeListener(positionListener)
        if (povListener) window.google.maps.event.removeListener(povListener)
      }
    }
  }, [showStreetView])

  const handleOpenStreetView = () => {
    setShowStreetView(true)
  }

  const handleAnalyze = () => {
    analyzeMutation.mutate({
      lat: position.lat,
      lon: position.lng,
      heading,
      pitch,
      fov,
    })
  }

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
            <p className="font-semibold">Google Maps API Key Required</p>
            <p className="text-sm mt-1">
              Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables to use Street View.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Street View Analysis</h1>

        {analyzeMutation.isError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
            <p className="font-semibold">Error</p>
            <p className="text-sm">
              {analyzeMutation.error instanceof Error
                ? analyzeMutation.error.message
                : 'Failed to analyze Street View image'}
            </p>
          </div>
        )}

        <LoadScript
          googleMapsApiKey={GOOGLE_MAPS_API_KEY}
          libraries={['places']}
        >
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Location
              </label>
              <Autocomplete
                onLoad={onLoadAutocomplete}
                onPlaceChanged={onPlaceChanged}
              >
                <input
                  type="text"
                  placeholder="Search for a location..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </Autocomplete>
            </div>

            {!showStreetView ? (
              <button
                onClick={handleOpenStreetView}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700"
              >
                Open Street View
              </button>
            ) : (
              <button
                onClick={() => setShowStreetView(false)}
                className="w-full bg-gray-600 text-white py-2 px-4 rounded-md font-medium hover:bg-gray-700"
              >
                Back to Map
              </button>
            )}
          </div>

          {!showStreetView ? (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={position}
                zoom={15}
                onLoad={onMapLoad}
                options={{
                  streetViewControl: true,
                  fullscreenControl: true,
                }}
              />
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div ref={streetViewDivRef} style={streetViewContainerStyle} />
            </div>
          )}
        </LoadScript>

        {showStreetView && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Street View Controls</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Heading (0-360°)
                </label>
                <input
                  type="number"
                  min="0"
                  max="360"
                  value={heading}
                  onChange={(e) => {
                    const newHeading = parseFloat(e.target.value)
                    setHeading(newHeading)
                    if (panorama) {
                      panorama.setPov({
                        heading: newHeading,
                        pitch,
                        zoom: panorama.getZoom() || 1,
                      })
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pitch (-90 to 90°)
                </label>
                <input
                  type="number"
                  min="-90"
                  max="90"
                  value={pitch}
                  onChange={(e) => {
                    const newPitch = parseFloat(e.target.value)
                    setPitch(newPitch)
                    if (panorama) {
                      panorama.setPov({
                        heading,
                        pitch: newPitch,
                        zoom: panorama.getZoom() || 1,
                      })
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  FOV (10-100°)
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={fov}
                  onChange={(e) => {
                    const newFov = parseFloat(e.target.value)
                    setFov(newFov)
                    if (panorama) {
                      // Convert FOV (10-100) to zoom (0-4)
                      const zoom = Math.round((newFov - 10) / 90 * 4)
                      panorama.setZoom(zoom)
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Location: {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
              </p>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={analyzeMutation.isPending}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {analyzeMutation.isPending ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </span>
              ) : (
                'Analyze This View'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
