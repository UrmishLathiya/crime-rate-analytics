import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Settings, 
  Users, 
  Upload, 
  RefreshCw, 
  CheckCircle,
  AlertTriangle,
  Loader2,
  FileText,
  Database,
  Trash2,
  UserPlus,
  Shield
} from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../context/AuthContext'

export default function AdminPanel() {
  const { user } = useAuth()
  const { request, isLoading } = useApi()
  const [users, setUsers] = useState([])
  const [usersLoaded, setUsersLoaded] = useState(false)
  const [retrainStatus, setRetrainStatus] = useState(null)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)

  const loadUsers = async () => {
    try {
      const data = await request('/admin/users')
      setUsers(data.users || [])
      setUsersLoaded(true)
    } catch (err) {
      console.error('Failed to load users:', err)
    }
  }

  const retrainModels = async () => {
    setRetrainStatus({ loading: true, message: 'Training in progress...' })
    try {
      const data = await request('/admin/retrain-models', { method: 'POST' })
      setRetrainStatus({ 
        success: true, 
        message: 'Models trained successfully!' 
      })
    } catch (err) {
      setRetrainStatus({ 
        error: true, 
        message: err.message 
      })
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file && file.name.endsWith('.csv')) {
      setSelectedFile(file)
      setUploadStatus(null)
    } else {
      setUploadStatus({ error: true, message: 'Please select a CSV file' })
    }
  }

  const uploadDataset = async () => {
    if (!selectedFile) return
    
    setUploadStatus({ loading: true, message: 'Uploading...' })
    
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      
      const response = await fetch('http://localhost:5000/admin/upload-dataset', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`
        },
        body: formData
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }
      
      setUploadStatus({ success: true, message: 'Dataset uploaded successfully!' })
      setSelectedFile(null)
    } catch (err) {
      setUploadStatus({ error: true, message: err.message })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-100 rounded-xl">
            <Shield className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Command Center</h2>
            <p className="text-gray-600">
              System administration and data management
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* User Management */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-blue-50">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">User Management</h3>
              <p className="text-sm text-gray-500">Manage system access</p>
            </div>
          </div>

          <motion.button
            onClick={loadUsers}
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-secondary w-full mb-4 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Users className="w-4 h-4" />
            )}
            Load Users
          </motion.button>

          <AnimatePresence>
            {usersLoaded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2"
              >
                {users.map((u, index) => (
                  <motion.div
                    key={u.username}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">
                        {u.role === 'admin' ? '👑' : u.role === 'analyst' ? '📊' : '👮'}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">{u.username}</p>
                        <p className="text-xs text-gray-500 capitalize">{u.role}</p>
                      </div>
                    </div>
                    <span className={`
                      text-xs px-2 py-1 rounded-full
                      ${u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}
                    `}>
                      {u.role}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dataset Upload */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-green-50">
              <Database className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Dataset Management</h3>
              <p className="text-sm text-gray-500">Upload crime data</p>
            </div>
          </div>

          <div 
            className={`
              border-2 border-dashed rounded-xl p-6 text-center mb-4
              transition-colors cursor-pointer
              ${selectedFile ? 'border-green-300 bg-green-50' : 'border-gray-200 hover:border-blue-300'}
            `}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              type="file"
              id="file-input"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />
            {selectedFile ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-8 h-8 text-green-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">{selectedFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  Click to select a CSV file
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Requires: date, district, crime_type columns
                </p>
              </>
            )}
          </div>

          <motion.button
            onClick={uploadDataset}
            disabled={!selectedFile || uploadStatus?.loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploadStatus?.loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Dataset
              </>
            )}
          </motion.button>

          {uploadStatus && !uploadStatus.loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`
                mt-4 p-3 rounded-lg flex items-center gap-2
                ${uploadStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}
              `}
            >
              {uploadStatus.success ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
              <span className="text-sm">{uploadStatus.message}</span>
            </motion.div>
          )}
        </div>

        {/* Model Retraining */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-purple-50">
              <Settings className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">System Training</h3>
              <p className="text-sm text-gray-500">Update prediction models</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-600">
              Retrain all prediction models using the latest dataset. This process 
              may take several minutes.
            </p>
          </div>

          <motion.button
            onClick={retrainModels}
            disabled={retrainStatus?.loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {retrainStatus?.loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Training...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Retrain Models
              </>
            )}
          </motion.button>

          {retrainStatus && !retrainStatus.loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`
                mt-4 p-3 rounded-lg flex items-center gap-2
                ${retrainStatus.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}
              `}
            >
              {retrainStatus.success ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
              <span className="text-sm">{retrainStatus.message}</span>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
