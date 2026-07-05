import { motion } from 'framer-motion'
import { LogOut, Bell, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header({ activeTab, onTabChange, tabs }) {
  const { user, logout } = useAuth()

  return (
    <header className="bg-[#1e3a5f] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Crime Analytics System</h1>
              <p className="text-xs text-blue-200">Department of Public Safety</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white/20 text-white'
                    : 'text-blue-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* User Info */}
          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user?.full_name || 'Officer'}</p>
                <p className="text-xs text-blue-200">
                  {user?.role === 'admin' ? 'Lead Analyst' : user?.role || 'Officer'}
                </p>
              </div>
              <div className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center text-sm font-bold">
                {(user?.full_name || user?.username || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
            
            <motion.button
              onClick={logout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  )
}
