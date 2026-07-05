import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, 
  Loader2, 
  Calendar, 
  MapPin,
  ArrowUp,
  ArrowDown,
  Minus,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react'
import { useForecast } from '../hooks/useApi'
import { generateForecastInsights, formatNumber } from '../utils/translations'

const districts = [
  { value: 'all', label: 'All Districts' },
  { value: 'central-delhi', label: 'Central Delhi' },
  { value: 'south-delhi', label: 'South Delhi' },
  { value: 'north-delhi', label: 'North Delhi' },
  { value: 'east-delhi', label: 'East Delhi' },
  { value: 'west-delhi', label: 'West Delhi' },
  { value: 'gurgaon', label: 'Gurgaon' },
  { value: 'noida', label: 'Noida' },
  { value: 'faridabad', label: 'Faridabad' }
]

const monthOptions = [
  { value: 3, label: 'Next 3 Months' },
  { value: 6, label: 'Next 6 Months' },
  { value: 12, label: 'Next 12 Months' }
]

export default function ForecastPanel() {
  const { generateForecast, forecastData, isLoading, error } = useForecast()
  const [district, setDistrict] = useState('all')
  const [months, setMonths] = useState(3)

  const handleGenerate = async () => {
    try {
      await generateForecast(district, months)
    } catch (err) {
      console.error('Forecast failed:', err)
    }
  }

  const insights = forecastData 
    ? generateForecastInsights(forecastData.forecast_data, forecastData.best_model)
    : []

  const getTrendIndicator = (current, previous) => {
    if (!previous) return { icon: Minus, color: 'text-gray-400' }
    const change = ((current - previous) / previous) * 100
    if (change > 5) return { icon: ArrowUp, color: 'text-red-500' }
    if (change < -5) return { icon: ArrowDown, color: 'text-green-500' }
    return { icon: Minus, color: 'text-gray-400' }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Controls Card */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-purple-50">
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Crime Forecast</h3>
            <p className="text-sm text-gray-500">
              Predict future crime patterns in your area
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <MapPin className="w-4 h-4 inline mr-1" />
              Area
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="input-field"
            >
              {districts.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Calendar className="w-4 h-4 inline mr-1" />
              Time Period
            </label>
            <select
              value={months}
              onChange={(e) => setMonths(parseInt(e.target.value))}
              className="input-field"
            >
              {monthOptions.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <motion.button
              onClick={handleGenerate}
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Generate Forecast'
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
        >
          {error}
        </motion.div>
      )}

      {/* Results */}
      <AnimatePresence>
        {forecastData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Insights Cards */}
            <div className="grid sm:grid-cols-3 gap-4">
              {insights.map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`
                    p-4 rounded-xl border
                    ${insight.type === 'critical' ? 'bg-red-50 border-red-200' : ''}
                    ${insight.type === 'warning' ? 'bg-amber-50 border-amber-200' : ''}
                    ${insight.type === 'success' ? 'bg-green-50 border-green-200' : ''}
                    ${insight.type === 'info' ? 'bg-blue-50 border-blue-200' : ''}
                  `}
                >
                  <div className="text-2xl mb-2">{insight.icon}</div>
                  <p className="font-semibold text-gray-900">{insight.message}</p>
                  <p className="text-sm text-gray-600 mt-1">{insight.action}</p>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="p-4 rounded-xl bg-indigo-50 border border-indigo-200"
              >
                <div className="text-2xl mb-2">📍</div>
                <p className="font-semibold text-gray-900">{forecastData.district}</p>
                <p className="text-sm text-gray-600 mt-1">Analysis Area</p>
              </motion.div>
            </div>

            {/* Forecast Table */}
            <div className="card">
              <h4 className="font-bold text-gray-900 mb-4">
                📊 Predicted Crime Levels
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 rounded-l-lg">
                        Month
                      </th>
                      <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
                        Expected Incidents
                      </th>
                      <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600 rounded-r-lg">
                        Trend
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {forecastData.forecast_data?.map((row, index) => {
                      const bestValue = row[forecastData.best_model]
                      const prevValue = index > 0 
                        ? forecastData.forecast_data[index - 1][forecastData.best_model]
                        : null
                      const trend = getTrendIndicator(bestValue, prevValue)
                      const TrendIcon = trend.icon

                      return (
                        <motion.tr
                          key={row.month}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-4 py-3 font-medium text-gray-900">
                            {row.month}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">
                              {formatNumber(bestValue)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <TrendIcon className={`w-5 h-5 mx-auto ${trend.color}`} />
                          </td>
                        </motion.tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Charts */}
            {forecastData.charts && !forecastData.charts.error && (
              <div className="grid md:grid-cols-2 gap-6">
                {forecastData.charts.forecast_trend && (
                  <div className="card">
                    <h4 className="font-bold text-gray-900 mb-4">
                      📈 Trend Analysis
                    </h4>
                    <img
                      src={`data:image/png;base64,${forecastData.charts.forecast_trend}`}
                      alt="Forecast trend"
                      className="w-full rounded-lg"
                    />
                  </div>
                )}
                {forecastData.charts.model_performance && (
                  <div className="card">
                    <h4 className="font-bold text-gray-900 mb-4">
                      🎯 Prediction Accuracy
                    </h4>
                    <img
                      src={`data:image/png;base64,${forecastData.charts.model_performance}`}
                      alt="Model performance"
                      className="w-full rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
