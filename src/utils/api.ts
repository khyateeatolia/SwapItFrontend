import axios from 'axios'

// Use environment variable for deployed backend, fallback to localhost for dev
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

// Add response interceptor for 401 handling
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Clear auth on 401
      localStorage.removeItem('campuscloset_auth')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

const api = {
  async callConcept(concept: string, action: string, params: Record<string, any>) {
    try {
      const response = await axios.post(API_BASE_URL, {
        concept,
        action,
        params
      })

      if (!response.data.success) {
        throw new Error(response.data.error || 'API request failed')
      }

      return response.data
    } catch (error: any) {
      if (error.response?.data?.error) {
        throw new Error(error.response.data.error)
      }
      throw error
    }
  }
}

export default api


