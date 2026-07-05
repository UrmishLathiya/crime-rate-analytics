import { motion } from 'framer-motion'
import { Shield, X, ChevronLeft, Map, BarChart3, Settings, Radio, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navIcons = {
  overview: BarChart3,
  forecast: Radio,
  risk: AlertTriangle,
  hotspots: Map,
  admin: Settings
}

function Sidebar({ tabs, activeTab, onTabChange, isOpen, onToggle }) {
  const { user, isAdmin } = useAuth()

  return (
    <>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onToggle}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 280 : 80, x: 0 }}
        className={`fixed lg:relative inset-y-0 left-0 z-50 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 flex flex-col transform transition-transform duration-200 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
          <motion.div animate={{ opacity: isOpen ? 1 : 0 }} className="flex items-center gap-3">
            <motion.div 
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
            >
              <Shield className="w-6 h-6 text-white" />
            </motion.div>
            {isOpen && (
              <div>
                <h1 className="font-black text-white tracking-tight">PATROL</h1>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Command Center</p>
              </div>
            )}
          </motion.div>
          
          <button onClick={onToggle} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors hidden lg:block">
            <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${!isOpen ? 'rotate-180' : ''}`} />
          </button>
          
          <button onClick={onToggle} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors lg:hidden">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-2">
          {tabs.map((tab, index) => {
            const isActive = activeTab === tab.id
            const isAdminTab = tab.id === 'admin'
            const IconComponent = navIcons[tab.id] || BarChart3
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 relative overflow-hidden ${isActive ? (isAdminTab ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30' : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30') : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              >
                {isActive && !isAdminTab && (
                  <motion.div layoutId="activeGlow" className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-indigo-500/20" />
                )}
                
                <IconComponent className={`w-5 h-5 relative z-10 ${isActive && !isAdminTab ? 'text-white' : ''}`} />
                {isOpen && <span className="font-semibold relative z-10">{tab.label}</span>}
                
                {(tab.id === 'risk' || tab.id === 'overview') && (
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className={`absolute right-3 w-2 h-2 rounded-full ${isOpen ? '' : 'right-1/2 translate-x-1/2 top-2'} ${tab.id === 'risk' ? 'bg-red-500' : 'bg-blue-400'}`}
                  />
                )}
              </motion.button>
            )
          })}
        </nav>

        {isOpen && (
          <div className="p-4 border-t border-slate-700/50">
            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-2 h-2 bg-emerald-400 rounded-full" />
                <span className="text-emerald-400 text-xs font-bold uppercase tracking-wide">System Online</span>
              </div>
              <p className="text-slate-400 text-xs">All services operational</p>
            </div>
          </div>
        )}

        {user && (
          <div className="p-4 border-t border-slate-700/50">
            <div className={`flex items-center gap-3 ${!isOpen ? 'justify-center' : ''}`}>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${isAdmin ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30' : 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30'}`}
              >
                {isAdmin ? '👑' : '👮'}
              </motion.div>
              {isOpen && (
                <div>
                  <p className="font-bold text-white text-sm">{user.full_name || user.username}</p>
                  <p className={`text-xs font-medium uppercase tracking-wide ${isAdmin ? 'text-amber-400' : 'text-blue-400'}`}>{user.role}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.aside>
    </>
  )
}

export default Sidebar
