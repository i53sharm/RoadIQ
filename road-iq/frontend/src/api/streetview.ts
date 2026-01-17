import { apiClient } from './client'
import { ImageResponse } from './images'

export interface StreetViewRequest {
  lat: number
  lon: number
  heading: number
  pitch: number
  fov: number
}

export const streetviewApi = {
  analyzeStreetView: async (request: StreetViewRequest): Promise<ImageResponse> => {
    return apiClient.post<ImageResponse>('/analyze-streetview', request)
  },
}
