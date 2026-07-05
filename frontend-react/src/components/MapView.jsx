import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Map, 
  Loader2, 
  RefreshCw, 
  Maximize2, 
  AlertTriangle,
  MapPin,
  Radio,
  Eye
} from 'lucide-react'
import { useHotspotMap } from '../hooks/useApi'

export default function MapView({ compact = false }) {
  const { generateMap, mapUrl, isLoading, error } = useHotspotMap()
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleGenerateMap = async () => {
    try {
      await generateMap()
    } catch (err) {
      console.error('Failed to generate map:', err)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="card bg-slate-900 border-slate-800 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20">
              <Map className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Hotspot Map</h3>
              <p className="text-sm text-slate-400">
                Live crime activity areas
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Live Monitoring Badge */}
            <motion.div
              animate={{ opacity: [1, 0.6, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-full"
            >
              <motion.span
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="w-2 h-2 bg-emerald-400 rounded-full"
              />
              <span className="text-emerald-400 text-xs font-bold">LIVE</span>
            </motion.div>

            {mapUrl && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsFullscreen(true)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400"
              >
                <Maximize2 className="w-5 h-5" />
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGenerateMap}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold shadow-lg shadow-emerald-500/30"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Update Map
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Map Content */}
        <div 
          className={`
            relative bg-slate-800 rounded-xl overflow-hidden
            ${compact ? 'h-64' : 'h-[500px]'}
          `}
        >
          {/* Grid Pattern Background */}
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }} />

          {!mapUrl && !isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {/* Animated Hotspot Visualization */}
              <div className="relative mb-6">
                <motion.div
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-red-500 rounded-full blur-xl"
                  style={{ width: 80, height: 80, margin: 'auto' }}
                />
                <motion.div
                  animate={{ 
                    scale: [1, 1.3, 1],
                    opacity: [0.7, 0.3, 0.7]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                  className="absolute inset-0 bg-red-500 rounded-full blur-md"
                  style={{ width: 60, height: 60, margin: 'auto', top: 10, left: 10 }}
                />
                <MapPin className="relative w-16 h-16 text-red-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
              </div>
              <p className="text-slate-400 font-medium">No map loaded</p>
              <p className="text-slate-500 text-sm mt-1">Click "Update Map" to view hotspots</p>
            </div>
          )}

          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Radio className="w-12 h-12 text-emerald-400" />
              </motion.div>
              <p className="text-white font-bold mt-4">
                Scanning crime patterns...
              </p>
              <p className="text-slate-400 text-sm mt-1">
                Analyzing live data
              </p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AlertTriangle className="w-12 h-12 text-red-500 mb-3" />
              <p className="text-white font-medium">{error}</p>
            </div>
          )}

          {mapUrl && (
            <iframe
              src={mapUrl}
              className="w-full h-full border-0"
              title="Crime Hotspot Map"
            />
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-8 text-sm">
          <div className="flex items-center gap-2">
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-4 h-4 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" 
            />
            <span className="text-slate-400 font-medium">High Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <span className="text-slate-400 font-medium">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]" />
            <span className="text-slate-400 font-medium">Low Risk</span>
          </div>
        </div>
      </motion.div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && mapUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/95 flex items-center justify-center p-4"
            onClick={() => setIsFullscreen(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="w-full max-w-6xl h-[85vh] bg-slate-800 rounded-2xl overflow-hidden border border-slate-700"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-900">
                <div className="flex items-center gap-3">
                  <Map className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-white">Crime Hotspot Map</h3>
                  <motion.div
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="flex items-center gap-1.5 bg-emerald-500/20 px-2 py-1 rounded-full"
                  >
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="text-emerald-400 text-xs font-bold">LIVE</span>
                  </motion.div>
                </div>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="p-2 rounded-lg hover:bg-slate-700 text-slate-400"
                >
                  ✕
                </button>
              </div>
              <iframe
                src={mapUrl}
                className="w-full h-[calc(100%-60px)] border-0"
                title="Crime Hotspot Map Fullscreen"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
