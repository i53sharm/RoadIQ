import { apiClient } from './client'

export interface Detection {
  label: string
  confidence: number
  x1: number
  y1: number
  x2: number
  y2: number
}

export interface Recommendation {
  title: string
  reason: string
}

export interface ImpactNote {
  title: string
  reason: string
}

export interface Impact {
  traffic_disruption: string
  lane_closure_risk: string
  safety_risk: string
  notes: ImpactNote[]
}

export interface AnalysisResult {
  score: number
  severity: string
  counts: {
    pothole: number
    crack: number
    lane_fade: number
    patch: number
  }
  recommendations: Recommendation[]
  impact: Impact | null
  model_version: string
}

export interface ImageResponse {
  image_id: string
  image_url: string
  width: number | null
  height: number | null
  detections: Detection[]
  result: AnalysisResult
}

export interface ImageListItem {
  id: string
  original_filename: string
  uploaded_at: string
  lat: number | null
  lon: number | null
  score: number | null
  severity: string | null
}

export interface ImageListResponse {
  images: ImageListItem[]
  total: number
  limit: number
  offset: number
}

export const imagesApi = {
  analyzeImage: async (
    file: File,
    lat?: number,
    lon?: number,
    roadName?: string
  ): Promise<ImageResponse> => {
    const formData = new FormData()
    formData.append('file', file)
    if (lat !== undefined) formData.append('lat', lat.toString())
    if (lon !== undefined) formData.append('lon', lon.toString())
    if (roadName) formData.append('road_name', roadName)

    return apiClient.post<ImageResponse>('/analyze-image', formData)
  },

  getImage: async (imageId: string): Promise<ImageResponse> => {
    return apiClient.get<ImageResponse>(`/images/${imageId}`)
  },

  listImages: async (
    limit = 20,
    offset = 0,
    severity?: string
  ): Promise<ImageListResponse> => {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    })
    if (severity) params.append('severity', severity)

    return apiClient.get<ImageListResponse>(`/images?${params.toString()}`)
  },

  getImageFile: (imageId: string): string => {
    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api'
    return `${API_BASE}/images/${imageId}/file`
  },

  deleteImage: async (imageId: string): Promise<void> => {
    await apiClient.delete(`/images/${imageId}`)
  },
}
