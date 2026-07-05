import { motion } from 'framer-motion'
import { CheckCircle, Users, Moon, Eye } from 'lucide-react'

const actions = [
  {
    icon: Users,
    title: 'Deploy patrol units',
    description: 'Assign 2 units to Central sector',
    priority: 'critical',
    color: 'red'
  },
  {
    icon: Moon,
    title: 'Increase night patrol',
    description: 'Focus on 10PM - 2AM window',
    priority: 'high',
    color: 'orange'
  },
  {
    icon: Eye,
    title: 'Monitor hotspot areas',
    description: 'Zone A-5, B-3 require attention',
    priority: 'medium',
    color: 'blue'
  }
]

export default function ActionPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gray-50 px-5 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Recommended Actions</h3>
              <p className="text-xs text-gray-500">Priority Tasks</p>
            </div>
          </div>
          <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">
            3 Pending
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="space-y-3">
          {actions.map((action, i) => {
            const Icon = action.icon
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`
                  flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer
                  ${action.color === 'red' ? 'bg-red-50 border-red-200 hover:bg-red-100' : ''}
                  ${action.color === 'orange' ? 'bg-orange-50 border-orange-200 hover:bg-orange-100' : ''}
                  ${action.color === 'blue' ? 'bg-blue-50 border-blue-200 hover:bg-blue-100' : ''}
                `}
              >
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
                  ${action.color === 'red' ? 'bg-red-500' : ''}
                  ${action.color === 'orange' ? 'bg-orange-500' : ''}
                  ${action.color === 'blue' ? 'bg-blue-500' : ''}
                `}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-900">{action.title}</h4>
                    <span className={`
                      text-xs font-medium px-2 py-0.5 rounded uppercase
                      ${action.color === 'red' ? 'text-red-600' : ''}
                      ${action.color === 'orange' ? 'text-orange-600' : ''}
                      ${action.color === 'blue' ? 'text-blue-600' : ''}
                    `}>
                      {action.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-0.5">{action.description}</p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Mark Complete Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-4 py-3 bg-[#1e3a5f] text-white rounded-xl font-medium hover:bg-[#2a4a73] transition-colors"
        >
          Mark All Complete
        </motion.button>
      </div>
    </motion.div>
  )
}
