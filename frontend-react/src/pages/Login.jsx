import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Shield, Eye, EyeOff, AlertCircle, CheckCircle, Wifi, WifiOff, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const API_BASE = 'http://localhost:5000'

const demoAccounts = [
  { username: 'admin', password: 'admin123', role: 'Commander', icon: '👑' },
  { username: 'analyst', password: 'analyst123', role: 'Analyst', icon: '📊' },
  { username: 'officer', password: 'officer123', role: 'Officer', icon: '👮' }
]

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [backendStatus, setBackendStatus] = useState('checking')

  // Check backend connection on mount
  useEffect(() => {
    checkBackend()
  }, [])

  const checkBackend = async () => {
    setBackendStatus('checking')
    try {
      const response = await fetch(`${API_BASE}/health`, { method: 'GET' })
      if (response.ok) {
        setBackendStatus('connected')
      } else {
        setBackendStatus('disconnected')
      }
    } catch (err) {
      setBackendStatus('disconnected')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (backendStatus !== 'connected') {
      setError('Backend server not available. Please start the server first.')
      return
    }

    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      await login(username, password)
      setSuccess('Login successful! Redirecting...')
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        setError('Cannot connect to server. Make sure backend is running on localhost:5000')
        setBackendStatus('disconnected')
      } else {
        setError(err.message || 'Login failed. Please check your credentials.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const fillDemo = (account) => {
    setUsername(account.username)
    setPassword(account.password)
    setError('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djJoLTJ2LTJoMnptMC00aDJ2MmgtMnYtMnptLTQgMHYyaC0ydi0yaDJ6bTIgMGgydjJoLTJ2LTJ6bS0yIDRoMnYyaC0ydi0yem0yLThoMnYyaC0ydi0yem0tNCAwdjJoLTJ2LTJoMnptLTIgNGgydjJoLTJ2LTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4"
            >
              <Shield className="w-8 h-8 text-blue-600" />
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-900">Crime Analytics</h1>
            <p className="text-gray-500 mt-1">Command Center Access</p>
          </div>

          {/* Backend Status */}
          <div className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg mb-4 ${
            backendStatus === 'connected' 
              ? 'bg-green-50 text-green-700'
              : backendStatus === 'checking'
                ? 'bg-blue-50 text-blue-700'
                : 'bg-red-50 text-red-700'
          }`}>
            {backendStatus === 'checking' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Connecting to server...</span>
              </>
            ) : backendStatus === 'connected' ? (
              <>
                <Wifi className="w-4 h-4" />
                <span className="text-sm">Server connected</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" />
                <span className="text-sm">Server offline</span>
                <button 
                  onClick={checkBackend}
                  className="ml-2 text-xs underline hover:no-underline"
                >
                  Retry
                </button>
              </>
            )}
          </div>

          {/* Error/Success Messages */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-start gap-2"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p>{error}</p>
                {backendStatus === 'disconnected' && (
                  <p className="mt-2 text-xs text-red-600">
                    Run: <code className="bg-red-100 px-1 rounded">cd backend && python secure_app.py</code>
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{success}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
                placeholder="Enter your username"
                required
                disabled={backendStatus !== 'connected'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  required
                  disabled={backendStatus !== 'connected'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading || backendStatus !== 'connected'}
              whileHover={{ scale: backendStatus === 'connected' ? 1.01 : 1 }}
              whileTap={{ scale: backendStatus === 'connected' ? 0.99 : 1 }}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </motion.button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
              Quick Access (Demo)
            </p>
            <div className="space-y-2">
              {demoAccounts.map((account) => (
                <motion.button
                  key={account.username}
                  onClick={() => fillDemo(account)}
                  disabled={backendStatus !== 'connected'}
                  whileHover={{ scale: backendStatus === 'connected' ? 1.02 : 1, x: backendStatus === 'connected' ? 4 : 0 }}
                  whileTap={{ scale: backendStatus === 'connected' ? 0.98 : 1 }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-xl">{account.icon}</span>
                  <div>
                    <p className="font-medium text-gray-900">{account.role}</p>
                    <p className="text-xs text-gray-500">
                      {account.username} / {account.password}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-blue-100 text-sm mt-4">
          Secure access for authorized personnel only
        </p>
      </motion.div>
    </div>
  )
}
