import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Loader2, ExternalLink } from 'lucide-react'
import { useHotspotMap } from '../hooks/useApi'

export default function HotspotCard({ onOpenFullMap }) {
  const { generateMap, mapData, isLoading, error } = useHotspotMap()
  const [hasFetched, setHasFetched] = useState(false)

  // Mock hotspots (would come from backend in real implementation)
  const hotspots = [
    { zone: 'A-5', status: 'Critical', color: 'red' },
    { zone: 'B-3', status: 'High', color: 'orange' },
    { zone: 'C-2', status: 'Moderate', color: 'yellow' },
  ]

  const handleGenerateMap = async () => {
    try {
      await generateMap()
      setHasFetched(true)
    } catch (err) {
      console.error('Map generation error:', err)
    }
  }

  // Auto-fetch on mount
  useEffect(() => {
    if (!hasFetched) {
      handleGenerateMap()
    }
  }, [])

  const openFullMap = () => {
    if (mapData?.fullMapUrl) {
      window.open(mapData.fullMapUrl, '_blank')
    } else if (onOpenFullMap) {
      onOpenFullMap()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Hotspot Map</h3>
              <p className="text-xs text-gray-500">Active Zones</p>
            </div>
          </div>
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex items-center gap-1.5 bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium"
          >
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
            {hasFetched ? 'Live' : 'Ready'}
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Mini Map Preview */}
        <div className="relative bg-slate-900 rounded-xl h-32 mb-4 overflow-hidden">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          ) : mapData?.fullMapUrl ? (
            // Show iframe preview of actual map
            <iframe
              src={mapData.fullMapUrl}
              className="absolute inset-0 w-full h-full border-0 pointer-events-none"
              title="Hotspot Map Preview"
            />
          ) : (
            <>
              {/* Grid Pattern */}
              <div className="absolute inset-0 opacity-20">
                <div className="h-full w-full" style={{
                  backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }} />
              </div>
              
              {/* Hotspot Dots */}
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute top-6 left-10 w-4 h-4 bg-red-500 rounded-full shadow-lg shadow-red-500/50"
              />
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                className="absolute top-12 right-12 w-3 h-3 bg-orange-500 rounded-full shadow-lg shadow-orange-500/50"
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                className="absolute bottom-8 left-1/2 w-2.5 h-2.5 bg-yellow-500 rounded-full shadow-lg shadow-yellow-500/50"
              />
            </>
          )}

          {/* Zone Label */}
          <div className="absolute bottom-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded font-medium">
            Zone A-5 Critical
          </div>

          {/* Map type indicator */}
          {mapData?.map_type && (
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
              {mapData.choropleth_available ? 'Enhanced Map' : 'Basic Map'}
            </div>
          )}
        </div>

        {/* Hotspot List */}
        <div className="space-y-2">
          {hotspots.map((spot, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
            >
              <div className="flex items-center gap-2">
                <motion.div 
                  animate={spot.color === 'red' ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                  className={`w-2 h-2 rounded-full ${
                    spot.color === 'red' ? 'bg-red-500' :
                    spot.color === 'orange' ? 'bg-orange-500' : 'bg-yellow-500'
                  }`} 
                />
                <span className="font-medium text-sm">Zone {spot.zone}</span>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded ${
                spot.color === 'red' ? 'bg-red-100 text-red-700' :
                spot.color === 'orange' ? 'bg-orange-100 text-orange-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {spot.status}
              </span>
            </motion.div>
          ))}
        </div>

        {/* View Full Map */}
        <motion.button 
          onClick={openFullMap}
          disabled={isLoading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-4 py-2.5 text-sm font-medium text-purple-600 hover:bg-purple-50 rounded-lg transition-colors flex items-center justify-center gap-2 border border-purple-200"
        >
          <ExternalLink className="w-4 h-4" />
          Open Full Map
        </motion.button>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-xs text-center mt-2">
            ⚠️ Map loading failed. Using preview mode.
          </p>
        )}
      </div>
    </motion.div>
  )
}
