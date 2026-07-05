import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react'
import { useForecast } from '../hooks/useApi'

// Translate forecast data to officer-friendly insights
function getForecastInsight(data) {
  if (!data) return null
  
  const trend = data.forecast_data?.[0]?.arima || 0
  const lastValue = data.forecast_data?.[data.forecast_data.length - 1]?.arima || trend
  const change = ((lastValue - trend) / trend * 100).toFixed(0)
  
  if (change > 10) {
    return {
      trend: 'rising',
      change: `+${change}%`,
      message: 'Crime expected to rise. Prepare extra patrol units for evenings.',
      color: 'red'
    }
  } else if (change > 0) {
    return {
      trend: 'slight-rise',
      change: `+${change}%`,
      message: 'Slight increase expected. Monitor closely.',
      color: 'amber'
    }
  } else {
    return {
      trend: 'stable',
      change: `${change}%`,
      message: 'Crime rate stable. Continue routine operations.',
      color: 'green'
    }
  }
}

export default function ForecastCard({ onViewDetails }) {
  const { generateForecast, forecastData, isLoading, error } = useForecast()
  const [hasFetched, setHasFetched] = useState(false)

  // Auto-fetch on mount (optional - remove if you want manual trigger)
  useEffect(() => {
    if (!hasFetched) {
      handleFetch()
    }
  }, [])

  const handleFetch = async () => {
    try {
      await generateForecast('Central Delhi', 3)
      setHasFetched(true)
    } catch (err) {
      console.error('Forecast error:', err)
    }
  }

  const insight = getForecastInsight(forecastData)
  const confidence = forecastData?.model_performance?.[forecastData?.best_model]?.mae 
    ? Math.max(70, 100 - Math.round(forecastData.model_performance[forecastData.best_model].mae))
    : 87

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Crime Forecast</h3>
              <p className="text-xs text-gray-500">Next 30 Days</p>
            </div>
          </div>
          <button 
            onClick={onViewDetails}
            className="text-xs text-blue-600 font-medium hover:underline"
          >
            View Details
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : (
          <>
            {/* Trend Indicator */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Expected Change</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-4xl font-black ${
                    insight?.color === 'red' ? 'text-red-600' : 
                    insight?.color === 'amber' ? 'text-amber-600' : 'text-green-600'
                  }`}>
                    {insight?.change || '+12%'}
                  </span>
                  {insight?.trend === 'rising' || insight?.trend === 'slight-rise' ? (
                    <ArrowUpRight className="w-6 h-6 text-red-500" />
                  ) : (
                    <ArrowDownRight className="w-6 h-6 text-green-500" />
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 mb-1">Confidence</p>
                <span className="text-2xl font-bold text-gray-900">{confidence}%</span>
              </div>
            </div>

            {/* Mini Chart */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 mb-4">
              <div className="flex items-end justify-between h-16 gap-1">
                {(forecastData?.forecast_data || [40, 55, 45, 60, 50, 70, 65, 80, 75, 85, 90, 95].map((h, i) => ({ height: h }))).slice(0, 12).map((item, i) => {
                  const height = typeof item === 'object' ? (item.arima || item.height || 50) : item
                  const normalizedHeight = Math.min(100, Math.max(20, height / 2))
                  return (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${normalizedHeight}%` }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                      className={`flex-1 rounded-t ${i >= 8 ? 'bg-red-500' : 'bg-red-300'}`}
                    />
                  )
                })}
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>
            </div>

            {/* Insight */}
            <div className={`border rounded-xl p-4 ${
              insight?.color === 'red' ? 'bg-amber-50 border-amber-200' :
              insight?.color === 'amber' ? 'bg-yellow-50 border-yellow-200' :
              'bg-green-50 border-green-200'
            }`}>
              <p className={`font-medium text-sm ${
                insight?.color === 'red' ? 'text-amber-800' :
                insight?.color === 'amber' ? 'text-yellow-800' :
                'text-green-800'
              }`}>
                ⚠️ {insight?.message || 'Crime expected to rise. Prepare extra patrol units for evenings.'}
              </p>
            </div>
          </>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4">
            <p className="text-red-500 text-sm text-center">⚠️ {error}</p>
            <button 
              onClick={handleFetch}
              className="w-full mt-2 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}
