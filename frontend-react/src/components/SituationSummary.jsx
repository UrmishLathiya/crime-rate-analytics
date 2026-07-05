import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight } from 'lucide-react'

export default function SituationSummary() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-2xl p-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30"
          >
            <AlertTriangle className="w-6 h-6 text-white" />
          </motion.div>
          
          <div>
            <h2 className="font-bold text-gray-900 text-lg">Situation Summary</h2>
            <p className="text-gray-600">
              High risk detected in <span className="font-semibold text-orange-600">3 areas</span>. 
              Immediate attention required for Central and North sectors.
            </p>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 bg-[#1e3a5f] text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:bg-[#2a4a73] transition-colors"
        >
          Take Action
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  )
}
