import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, CheckCircle, Loader2, RefreshCw } from 'lucide-react'
import Header from '../components/Header'
import SituationSummary from '../components/SituationSummary'
import RiskCard from '../components/RiskCard'
import ForecastCard from '../components/ForecastCard'
import HotspotCard from '../components/HotspotCard'
import ActionPanel from '../components/ActionPanel'
import IncidentTable from '../components/IncidentTable'
import ForecastPage from '../components/ForecastPage'
import { useAuth } from '../context/AuthContext'
import { useHealthCheck, useHotspotMap } from '../hooks/useApi'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'forecast', label: 'Forecast' },
  { id: 'hotspots', label: 'Hotspots' },
  { id: 'reports', label: 'Reports' }
]

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const { isAdmin } = useAuth()
  const { checkHealth, health, isLoading: healthLoading, error: healthError } = useHealthCheck()
  const [backendStatus, setBackendStatus] = useState('checking')

  // Check backend health on mount
  useEffect(() => {
    checkBackend()
  }, [])

  const checkBackend = async () => {
    setBackendStatus('checking')
    try {
      await checkHealth()
      setBackendStatus('connected')
    } catch (err) {
      setBackendStatus('disconnected')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header activeTab={activeTab} onTabChange={setActiveTab} tabs={tabs} />
      
      {/* Backend Status Banner */}
      <AnimatePresence>
        {backendStatus !== 'connected' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`px-4 py-3 ${
              backendStatus === 'checking' 
                ? 'bg-blue-50 border-b border-blue-100' 
                : 'bg-red-50 border-b border-red-100'
            }`}
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                {backendStatus === 'checking' ? (
                  <>
                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    <span className="text-blue-700 font-medium">Connecting to backend...</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <span className="text-red-700 font-medium">
                      Backend not available. Start the server: <code className="bg-red-100 px-2 py-0.5 rounded">cd backend && python secure_app.py</code>
                    </span>
                  </>
                )}
              </div>
              {backendStatus === 'disconnected' && (
                <button
                  onClick={checkBackend}
                  className="flex items-center gap-2 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connected indicator (subtle) */}
      {backendStatus === 'connected' && (
        <div className="bg-green-50 border-b border-green-100 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-green-700 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>Backend connected</span>
            {health?.components && (
              <span className="text-green-600">
                • Dataset: {health.components.dataset ? '✓' : '✗'} 
                • Models: {health.components.models_dir ? '✓' : '✗'}
              </span>
            )}
          </div>
        </div>
      )}
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <SituationSummary />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <RiskCard interactive={true} />
                <ForecastCard onViewDetails={() => setActiveTab('forecast')} />
                <HotspotCard onOpenFullMap={() => setActiveTab('hotspots')} />
                <ActionPanel />
              </div>
              
              <IncidentTable />
            </motion.div>
          )}
          
          {activeTab === 'forecast' && (
            <motion.div
              key="forecast"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ForecastPage />
            </motion.div>
          )}
          
          {activeTab === 'hotspots' && (
            <motion.div
              key="hotspots"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <HotspotFullView />
            </motion.div>
          )}
          
          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">Reports</h2>
              <p className="text-gray-500">Report generation coming soon...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © 2024 Crime Analytics System. Law Enforcement Restricted Access Only.
            </p>
            <div className="flex gap-6 text-sm text-gray-500">
              <a href="#" className="hover:text-blue-600">Privacy Protocol</a>
              <a href="#" className="hover:text-blue-600">System Health</a>
              <a href="#" className="hover:text-blue-600">Officer Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Full-page hotspot view component
function HotspotFullView() {
  const { generateMap, mapData, isLoading, error } = useHotspotMap()
  
  useEffect(() => {
    generateMap()
  }, [])

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Crime Hotspot Analysis</h2>
        
        {isLoading ? (
          <div className="h-96 flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
          </div>
        ) : mapData?.fullMapUrl ? (
          <iframe
            src={mapData.fullMapUrl}
            className="w-full h-[600px] rounded-xl border border-gray-200"
            title="Crime Hotspot Map"
          />
        ) : (
          <div className="h-96 bg-slate-900 rounded-xl flex items-center justify-center">
            <p className="text-gray-400">
              {error || 'Map not available. Check backend connection.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
