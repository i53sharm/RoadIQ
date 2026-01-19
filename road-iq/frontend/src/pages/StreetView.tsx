import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { LoadScript, GoogleMap, Autocomplete } from '@react-google-maps/api'
import { streetviewApi, StreetViewRequest } from '../api/streetview'

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

const mapContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 64px)', // Subtract header height (64px)
}

const streetViewContainerStyle = {
  width: '100%',
  height: 'calc(100vh - 64px)', // Subtract header height (64px)
}

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060,
}

export default function StreetView() {
  const navigate = useNavigate()
  const location = useLocation()
  const [position, setPosition] = useState(defaultCenter)
  const [heading, setHeading] = useState(0)
  const [pitch, setPitch] = useState(0)
  const [fov, setFov] = useState(90)
  const [showStreetView, setShowStreetView] = useState(false)
  const [showPanel, setShowPanel] = useState(false)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [streetViewService, setStreetViewService] = useState<google.maps.StreetViewService | null>(null)
  const [panorama, setPanorama] = useState<google.maps.StreetViewPanorama | null>(null)
  const [streetViewStatus, setStreetViewStatus] = useState<string>('')
  const [mapsLoaded, setMapsLoaded] = useState(false)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
  const streetViewDivRef = useRef<HTMLDivElement>(null)

  const navLinks = [
    { path: '/upload', label: 'Upload' },
    { path: '/streetview', label: 'Street View' },
    { path: '/dashboard', label: 'Dashboard' },
  ]

  // Check if Google Maps API is already loaded when component mounts
  useEffect(() => {
    const checkMaps = () => {
      if (typeof window !== 'undefined' && window.google?.maps) {
        setMapsLoaded(true)
        return true
      }
      return false
    }
    
    // Check immediately
    if (checkMaps()) return
    
    // If not loaded, check periodically (max 5 seconds)
    let attempts = 0
    const maxAttempts = 50 // 5 seconds max
    const interval = setInterval(() => {
      attempts++
      if (checkMaps() || attempts >= maxAttempts) {
        clearInterval(interval)
        if (attempts >= maxAttempts && !mapsLoaded) {
          console.warn('Google Maps API did not load within timeout')
        }
      }
    }, 100)
    
    return () => clearInterval(interval)
  }, [mapsLoaded])

  const analyzeMutation = useMutation({
    mutationFn: async (request: StreetViewRequest) => {
      return streetviewApi.analyzeStreetView(request)
    },
    onSuccess: (data) => {
      // Clean up panorama before navigating
      if (panorama) {
        google.maps.event.clearInstanceListeners(panorama)
        setPanorama(null)
      }
      setShowStreetView(false)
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
  }, [map, panorama])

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

  // Reset state when component mounts to ensure clean initialization
  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (panorama) {
        try {
          google.maps.event.clearInstanceListeners(panorama)
        } catch (e) {
          console.warn('Error cleaning up panorama on unmount:', e)
        }
      }
      setMap(null)
      setPanorama(null)
      setShowStreetView(false)
      setShowPanel(false)
    }
  }, [])

  // Update panorama position/POV when they change (but don't recreate panorama)
  useEffect(() => {
    if (panorama && showStreetView) {
      const currentPos = panorama.getPosition()
      const currentPov = panorama.getPov()
      
      // Only update if position actually changed
      if (currentPos && (Math.abs(currentPos.lat() - position.lat) > 0.0001 || Math.abs(currentPos.lng() - position.lng) > 0.0001)) {
        panorama.setPosition(position)
      }
      
      // Only update if POV actually changed
      if (Math.abs(currentPov.heading - heading) > 1 || Math.abs(currentPov.pitch - pitch) > 1) {
        panorama.setPov({ heading, pitch })
      }
    }
  }, [panorama, position, heading, pitch, showStreetView])

  // Initialize Street View panorama when showStreetView becomes true
  useEffect(() => {
    if (!showStreetView || !streetViewDivRef.current) {
      // Clean up panorama when hiding Street View
      if (panorama) {
        google.maps.event.clearInstanceListeners(panorama)
        setPanorama(null)
      }
      return
    }

    // Wait for Google Maps API to be fully loaded
    if (typeof window === 'undefined' || !window.google?.maps?.StreetViewPanorama) {
      return
    }

    // Small delay to ensure DOM is ready and API is fully loaded
    const timer = setTimeout(() => {
      if (!streetViewDivRef.current) return

      // Clean up existing panorama if any
      if (panorama) {
        google.maps.event.clearInstanceListeners(panorama)
      }

      const panoramaInstance = new window.google.maps.StreetViewPanorama(streetViewDivRef.current, {
        position,
        pov: {
          heading,
          pitch,
        },
        zoom: 1,
      })
      
      // Listen for status changes to detect black images (Street View not available)
      panoramaInstance.addListener('status_changed', () => {
        const status = panoramaInstance.getStatus()
        setStreetViewStatus(status)
        if (status !== 'OK') {
          console.warn('Street View status:', status, '- Street View may not be available at this location')
        }
      })
      
      // Listen for position changes
      panoramaInstance.addListener('position_changed', () => {
        const pos = panoramaInstance.getPosition()
        if (pos) {
          setPosition({ lat: pos.lat(), lng: pos.lng() })
        }
      })
      
      // Listen for POV changes
      panoramaInstance.addListener('pov_changed', () => {
        const pov = panoramaInstance.getPov()
        setHeading(pov.heading)
        setPitch(pov.pitch)
      })
      
      setPanorama(panoramaInstance)
    }, 100)

    return () => {
      clearTimeout(timer)
      // Cleanup panorama and listeners when effect re-runs or component unmounts
      if (panorama) {
        google.maps.event.clearInstanceListeners(panorama)
        setPanorama(null)
      }
    }
  }, [showStreetView])

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (panorama) {
        try {
          google.maps.event.clearInstanceListeners(panorama)
        } catch (e) {
          console.warn('Error cleaning up panorama:', e)
        }
      }
    }
  }, [panorama])

  const handleOpenStreetView = () => {
    // Ensure Google Maps API is loaded before opening Street View
    if (typeof window !== 'undefined' && window.google?.maps?.StreetViewPanorama) {
      setShowStreetView(true)
      setShowPanel(true)
    } else {
      console.error('Google Maps API not ready')
      alert('Please wait for the map to load before opening Street View.')
    }
  }

  const handleCloseStreetView = () => {
    if (panorama) {
      google.maps.event.clearInstanceListeners(panorama)
      setPanorama(null)
    }
    setShowStreetView(false)
    setStreetViewStatus('')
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
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-4 rounded-lg">
          <p className="font-semibold">Google Maps API Key Required</p>
          <p className="text-sm mt-1">
            Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables to use Street View.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900">
      {/* Header Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/upload" className="flex items-center group">
                <motion.span 
                  className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  RoadIQ
                </motion.span>
              </Link>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.path}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={link.path}
                      className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                        location.pathname === link.path
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                      }`}
                    >
                      {link.label}
                      {location.pathname === link.path && (
                        <motion.div
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                          layoutId="activeTab"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <LoadScript
        googleMapsApiKey={GOOGLE_MAPS_API_KEY}
        libraries={['places']}
        onLoad={() => {
          console.log('Google Maps API loaded')
          setMapsLoaded(true)
        }}
        onError={(error) => {
          console.error('Google Maps API error:', error)
        }}
      >
        {!mapsLoaded && (
          <div className="absolute inset-0 top-16 flex items-center justify-center bg-gray-900 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <motion.div
                className="inline-block rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              />
              <p className="text-white text-xl font-semibold">Loading map...</p>
            </motion.div>
          </div>
        )}
        
        {mapsLoaded && (
          <>
        {/* Top Search Bar */}
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-2xl px-4"
        >
          <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-2xl p-2">
            <Autocomplete
              onLoad={onLoadAutocomplete}
              onPlaceChanged={onPlaceChanged}
            >
              <input
                type="text"
                placeholder="Search intersections or addresses..."
                className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-transparent border-none outline-none text-lg"
              />
            </Autocomplete>
          </div>
        </motion.div>

        {/* Map or Street View Container */}
        <div className="absolute inset-0 top-16">
          {!showStreetView ? (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={position}
              zoom={15}
              onLoad={onMapLoad}
              options={{
                streetViewControl: false,
                fullscreenControl: false,
                mapTypeControl: false,
                zoomControl: true,
                zoomControlOptions: {
                  position: google.maps.ControlPosition.RIGHT_BOTTOM,
                },
                styles: [
                  {
                    featureType: 'all',
                    elementType: 'geometry',
                    stylers: [{ color: '#242f3e' }],
                  },
                  {
                    featureType: 'all',
                    elementType: 'labels.text.stroke',
                    stylers: [{ color: '#242f3e' }],
                  },
                  {
                    featureType: 'all',
                    elementType: 'labels.text.fill',
                    stylers: [{ color: '#746855' }],
                  },
                  {
                    featureType: 'water',
                    elementType: 'geometry',
                    stylers: [{ color: '#17263c' }],
                  },
                  {
                    featureType: 'road',
                    elementType: 'geometry',
                    stylers: [{ color: '#38414e' }],
                  },
                  {
                    featureType: 'road',
                    elementType: 'geometry.stroke',
                    stylers: [{ color: '#212a37' }],
                  },
                  {
                    featureType: 'road',
                    elementType: 'labels.text.fill',
                    stylers: [{ color: '#9ca5b3' }],
                  },
                  {
                    featureType: 'poi',
                    elementType: 'geometry',
                    stylers: [{ color: '#263238' }],
                  },
                ] as google.maps.MapTypeStyle[],
              }}
            />
          ) : (
            <div className="relative w-full h-full">
              <div ref={streetViewDivRef} style={streetViewContainerStyle} />
              {streetViewStatus && streetViewStatus !== 'OK' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50 bg-red-500/90 backdrop-blur-md text-white px-6 py-3 rounded-lg shadow-xl"
                >
                  <p className="font-semibold">No Street View Available</p>
                  <p className="text-sm">Try selecting a nearby road or intersection</p>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Floating Action Buttons */}
        <div className="absolute bottom-6 right-6 z-50 flex flex-col gap-3">
          {!showStreetView ? (
            <motion.button
              onClick={handleOpenStreetView}
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-full shadow-2xl font-semibold flex items-center gap-2 hover:shadow-blue-500/50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>📍</span>
              <span>Open Street View</span>
            </motion.button>
          ) : (
            <>
              <motion.button
                onClick={handleCloseStreetView}
                className="bg-gray-700/90 backdrop-blur-md text-white px-6 py-4 rounded-full shadow-2xl font-semibold flex items-center gap-2 hover:bg-gray-600"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>🗺️</span>
                <span>Back to Map</span>
              </motion.button>
              <motion.button
                onClick={() => setShowPanel(!showPanel)}
                className="bg-white/90 backdrop-blur-md text-gray-900 px-6 py-4 rounded-full shadow-2xl font-semibold flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span>{showPanel ? '◀' : '▶'}</span>
                <span>Controls</span>
              </motion.button>
            </>
          )}
        </div>

        {/* Side Panel for Controls */}
        <AnimatePresence>
          {showPanel && showStreetView && (
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ type: 'spring', damping: 25 }}
              className="absolute top-0 right-0 h-full w-96 bg-white/95 backdrop-blur-md shadow-2xl z-40 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Street View Controls</h2>
                  <button
                    onClick={() => setShowPanel(false)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                {analyzeMutation.isError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 bg-red-50 border-2 border-red-200 text-red-800 px-4 py-3 rounded-lg"
                  >
                    <p className="font-semibold">Error</p>
                    <p className="text-sm">
                      {analyzeMutation.error instanceof Error
                        ? analyzeMutation.error.message
                        : 'Failed to analyze Street View image'}
                    </p>
                  </motion.div>
                )}

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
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
                          })
                        }
                      }}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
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
                          })
                        }
                      }}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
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
                          const zoom = Math.round((newFov - 10) / 90 * 4)
                          panorama.setZoom(zoom)
                        }
                      }}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs font-medium text-gray-600 mb-1">Location</p>
                    <p className="text-sm font-mono text-gray-900">
                      {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
                    </p>
                  </div>

                  <motion.button
                    onClick={handleAnalyze}
                    disabled={analyzeMutation.isPending}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                    whileHover={!analyzeMutation.isPending ? { scale: 1.02 } : {}}
                    whileTap={!analyzeMutation.isPending ? { scale: 0.98 } : {}}
                  >
                    {analyzeMutation.isPending ? (
                      <span className="flex items-center justify-center space-x-2">
                        <motion.div
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        />
                        <span>Analyzing...</span>
                      </span>
                    ) : (
                      'Analyze This View'
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </>
        )}
      </LoadScript>
    </div>
  )
}
