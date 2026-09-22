import { createContext, useContext, type ReactNode } from 'react'
import { useJsApiLoader, type Libraries } from '@react-google-maps/api'

// Must be a stable reference — recreating this array remounts the Maps loader.
const LIBRARIES: Libraries = ['places']

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

type GoogleMapsContextValue = {
  isLoaded: boolean
  loadError: Error | undefined
  apiKey: string
}

const GoogleMapsContext = createContext<GoogleMapsContextValue>({
  isLoaded: false,
  loadError: undefined,
  apiKey: GOOGLE_MAPS_API_KEY,
})

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'road-iq-google-maps',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES,
  })

  return (
    <GoogleMapsContext.Provider
      value={{ isLoaded, loadError, apiKey: GOOGLE_MAPS_API_KEY }}
    >
      {children}
    </GoogleMapsContext.Provider>
  )
}

export function useGoogleMaps() {
  return useContext(GoogleMapsContext)
}
