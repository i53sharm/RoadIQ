const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api'

export const apiClient = {
  get: async <T>(path: string): Promise<T> => {
    const response = await fetch(`${API_BASE}${path}`)
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: response.statusText }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }
    return response.json()
  },

  post: async <T>(path: string, body?: FormData | object): Promise<T> => {
    const options: RequestInit = {
      method: 'POST',
    }

    if (body instanceof FormData) {
      options.body = body
    } else if (body) {
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify(body)
    }

    const response = await fetch(`${API_BASE}${path}`, options)
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: response.statusText }))
      throw new Error(error.detail || `HTTP ${response.status}`)
    }
    return response.json()
  },
}
