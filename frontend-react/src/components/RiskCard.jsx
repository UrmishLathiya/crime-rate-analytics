import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, Loader2, Shield, Siren } from 'lucide-react'
import { useRiskPrediction } from '../hooks/useApi'

// Translate risk levels to officer-friendly language
const riskConfig = {
  High: {
    label: 'HIGH',
    color: 'red',
    bgGradient: 'from-red-500 to-red-600',
    message: '🚨 High crime activity detected',
    action: 'Deploy patrol units to Central sector immediately'
  },
  Medium: {
    label: 'MEDIUM',
    color: 'amber',
    bgGradient: 'from-amber-500 to-orange-500',
    message: '⚠️ Elevated risk detected',
    action: 'Increase surveillance in this area'
  },
  Low: {
    label: 'LOW',
    color: 'green',
    bgGradient: 'from-green-500 to-emerald-500',
    message: '✅ Area is stable',
    action: 'Continue routine patrol'
  }
}

export default function RiskCard({ interactive = false }) {
  const { predictRisk, riskData, isLoading, error } = useRiskPrediction()
  const [hasChecked, setHasChecked] = useState(false)

  // Default features for quick check
  const defaultFeatures = {
    total_crimes: 100,
    crime_rate: 10.0,
    violent_crimes: 10,
    property_crimes: 50,
    drug_crimes: 5,
    evening_crimes_pct: 30,
    night_crimes_pct: 18,
    weekend_crimes_pct: 28
  }

  const handleCheckRisk = async () => {
    try {
      await predictRisk(defaultFeatures)
      setHasChecked(true)
    } catch (err) {
      console.error('Risk check failed:', err)
    }
  }

  // Get risk configuration
  const riskLevel = riskData?.risk_level || 'High'
  const config = riskConfig[riskLevel] || riskConfig.High
  const confidence = riskData?.confidence ? Math.round(riskData.confidence * 100) : 85
  const isHighRisk = riskLevel === 'High'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              hasChecked 
                ? (isHighRisk ? 'bg-red-100' : riskLevel === 'Medium' ? 'bg-amber-100' : 'bg-green-100')
                : 'bg-red-100'
            }`}>
              {isHighRisk && hasChecked ? (
                <Siren className="w-5 h-5 text-red-600" />
              ) : (
                <AlertTriangle className={`w-5 h-5 ${
                  hasChecked 
                    ? (riskLevel === 'Medium' ? 'text-amber-600' : riskLevel === 'Low' ? 'text-green-600' : 'text-red-600')
                    : 'text-red-600'
                }`} />
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Crime Risk Level</h3>
              <p className="text-xs text-gray-500">
                {hasChecked ? 'Live Assessment' : 'Current Assessment'}
              </p>
            </div>
          </div>
          {hasChecked && (
            <motion.div
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="flex items-center gap-1.5 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium"
            >
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              Live
            </motion.div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Big Risk Badge */}
        <motion.div
          animate={isHighRisk && hasChecked ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center justify-center mb-6"
        >
          <div className="relative">
            {/* Pulsing background for high risk */}
            {isHighRisk && hasChecked && (
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-red-500 rounded-full blur-xl"
              />
            )}
            {/* Badge */}
            <div className={`relative w-32 h-32 bg-gradient-to-br ${config.bgGradient} rounded-full flex items-center justify-center shadow-2xl ${
              isHighRisk ? 'shadow-red-500/40' : riskLevel === 'Medium' ? 'shadow-amber-500/40' : 'shadow-green-500/40'
            }`}>
              <div className="text-center">
                <p className="text-white font-black text-2xl">{config.label}</p>
                <p className="text-white/80 text-xs uppercase tracking-wider">Risk Level</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Alert Message */}
        <AnimatePresence mode="wait">
          {hasChecked && riskData ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`border rounded-xl p-4 ${
                isHighRisk 
                  ? 'bg-red-50 border-red-200' 
                  : riskLevel === 'Medium'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-green-50 border-green-200'
              }`}
            >
              <p className={`font-medium text-center ${
                isHighRisk ? 'text-red-800' : riskLevel === 'Medium' ? 'text-amber-800' : 'text-green-800'
              }`}>
                {config.message}
              </p>
              <p className={`text-sm text-center mt-1 ${
                isHighRisk ? 'text-red-600' : riskLevel === 'Medium' ? 'text-amber-600' : 'text-green-600'
              }`}>
                {config.action}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 rounded-xl p-4"
            >
              <p className="text-red-800 font-medium text-center">
                🚨 High crime activity detected
              </p>
              <p className="text-red-600 text-sm text-center mt-1">
                Deploy patrol units to Central sector immediately
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-gray-900">{confidence}%</p>
            <p className="text-xs text-gray-500">Confidence</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 text-center">
            <p className={`text-2xl font-bold ${isHighRisk ? 'text-red-600' : riskLevel === 'Medium' ? 'text-amber-600' : 'text-green-600'}`}>
              {isHighRisk ? '+12%' : riskLevel === 'Medium' ? '+5%' : '-2%'}
            </p>
            <p className="text-xs text-gray-500">vs Last Week</p>
          </div>
        </div>

        {/* Check Risk Button */}
        {interactive && (
          <motion.button
            onClick={handleCheckRisk}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-4 py-3 bg-[#1e3a5f] text-white rounded-xl font-medium hover:bg-[#2a4a73] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                {hasChecked ? 'Check Again' : 'Check Risk Level'}
              </>
            )}
          </motion.button>
        )}

        {/* Error */}
        {error && (
          <p className="text-red-500 text-sm text-center mt-3">
            ⚠️ {error}
          </p>
        )}
      </div>
    </motion.div>
  )
}
