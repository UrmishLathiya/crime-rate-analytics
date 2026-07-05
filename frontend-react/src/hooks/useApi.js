import { useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'

const API_BASE = 'http://localhost:5000'

export function useApi() {
  const { apiCall } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (endpoint, options = {}) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await apiCall(endpoint, options)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Request failed')
      }
      
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [apiCall])

  return { request, isLoading, error, setError }
}

// Forecast API hook
export function useForecast() {
  const { request, isLoading, error } = useApi()
  const [forecastData, setForecastData] = useState(null)

  const generateForecast = async (district = 'all', monthsAhead = 6) => {
    try {
      const data = await request('/forecast-district', {
        method: 'POST',
        body: JSON.stringify({ district, months_ahead: monthsAhead })
      })
      setForecastData(data)
      return data
    } catch (err) {
      console.error('Forecast error:', err)
      throw err
    }
  }

  const clearForecast = () => setForecastData(null)

  return { generateForecast, forecastData, isLoading, error, clearForecast }
}

// Risk Prediction API hook
export function useRiskPrediction() {
  const { request, isLoading, error } = useApi()
  const [riskData, setRiskData] = useState(null)

  const predictRisk = async (features) => {
    try {
      const data = await request('/predict-risk', {
        method: 'POST',
        body: JSON.stringify({ features })
      })
      setRiskData(data)
      return data
    } catch (err) {
      console.error('Risk prediction error:', err)
      throw err
    }
  }

  const clearRisk = () => setRiskData(null)

  return { predictRisk, riskData, isLoading, error, clearRisk }
}

// Hotspot Map API hook
export function useHotspotMap() {
  const { request, isLoading, error } = useApi()
  const [mapData, setMapData] = useState(null)

  const generateMap = async () => {
    try {
      const data = await request('/hotspot-map', {
        method: 'GET'
      })
      // Build full URL for the map
      if (data.map_url) {
        data.fullMapUrl = `${API_BASE}${data.map_url}`
      }
      setMapData(data)
      return data
    } catch (err) {
      console.error('Hotspot map error:', err)
      throw err
    }
  }

  return { generateMap, mapData, isLoading, error }
}

// Dataset Info API hook
export function useDatasetInfo() {
  const { request, isLoading, error } = useApi()
  const [datasetInfo, setDatasetInfo] = useState(null)

  const fetchDatasetInfo = async () => {
    try {
      const data = await request('/dataset-info', {
        method: 'GET'
      })
      setDatasetInfo(data.dataset_info)
      return data
    } catch (err) {
      console.error('Dataset info error:', err)
      throw err
    }
  }

  return { fetchDatasetInfo, datasetInfo, isLoading, error }
}

// Health Check API hook
export function useHealthCheck() {
  const [health, setHealth] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const checkHealth = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/health`)
      const data = await response.json()
      setHealth(data)
      return data
    } catch (err) {
      setError('Backend not available')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return { checkHealth, health, isLoading, error }
}

// Admin API hooks
export function useAdminApi() {
  const { request, isLoading, error } = useApi()

  const getUsers = async () => {
    return await request('/admin/users', { method: 'GET' })
  }

  const createUser = async (userData) => {
    return await request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    })
  }

  const updateUser = async (username, updates) => {
    return await request(`/admin/users/${username}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
  }

  const deleteUser = async (username) => {
    return await request(`/admin/users/${username}`, {
      method: 'DELETE'
    })
  }

  const retrainModels = async () => {
    return await request('/admin/retrain-models', {
      method: 'POST'
    })
  }

  return { getUsers, createUser, updateUser, deleteUser, retrainModels, isLoading, error }
}
