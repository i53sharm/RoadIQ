import { apiClient } from './client'

export interface MapPoint {
  lat: number
  lon: number
  score: number
  severity: string
  image_id: string
}

export const mapApi = {
  getPoints: async (): Promise<MapPoint[]> => {
    return apiClient.get<MapPoint[]>('/map/points')
  },
}
