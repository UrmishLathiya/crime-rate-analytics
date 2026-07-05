import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Eye, MoreHorizontal, TrendingUp, TrendingDown } from 'lucide-react'

const incidents = [
  {
    id: 1,
    type: 'Theft',
    location: 'Central Market, Sector 5',
    riskDelta: '+8%',
    trending: 'up',
    status: 'Under Review',
    statusColor: 'yellow'
  },
  {
    id: 2,
    type: 'Assault',
    location: 'Park Avenue, Block B',
    riskDelta: '+15%',
    trending: 'up',
    status: 'Critical',
    statusColor: 'red'
  },
  {
    id: 3,
    type: 'Vandalism',
    location: 'Industrial Zone',
    riskDelta: '-3%',
    trending: 'down',
    status: 'Resolved',
    statusColor: 'green'
  },
  {
    id: 4,
    type: 'Burglary',
    location: 'Residential Area, Phase 2',
    riskDelta: '+5%',
    trending: 'up',
    status: 'Active',
    statusColor: 'blue'
  }
]

export default function IncidentTable() {
  const [period, setPeriod] = useState('weekly')

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.4 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Recent Incident Analytics</h3>
              <p className="text-xs text-gray-500">Live data from patrol reports</p>
            </div>
          </div>
          
          {/* Period Toggle */}
          <div className="flex items-center bg-gray-200 rounded-lg p-1">
            <button
              onClick={() => setPeriod('weekly')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                period === 'weekly'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setPeriod('monthly')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                period === 'monthly'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Incident Type
              </th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Risk Delta
              </th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="text-left py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident, i) => (
              <motion.tr
                key={incident.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
              >
                <td className="py-4 px-6">
                  <span className="font-medium text-gray-900">{incident.type}</span>
                </td>
                <td className="py-4 px-6">
                  <span className="text-gray-600">{incident.location}</span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-1">
                    {incident.trending === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-red-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-green-500" />
                    )}
                    <span className={`font-medium ${
                      incident.trending === 'up' ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {incident.riskDelta}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className={`
                    inline-flex px-3 py-1 rounded-full text-xs font-medium
                    ${incident.statusColor === 'red' ? 'bg-red-100 text-red-700' : ''}
                    ${incident.statusColor === 'yellow' ? 'bg-yellow-100 text-yellow-700' : ''}
                    ${incident.statusColor === 'green' ? 'bg-green-100 text-green-700' : ''}
                    ${incident.statusColor === 'blue' ? 'bg-blue-100 text-blue-700' : ''}
                  `}>
                    {incident.status}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <Eye className="w-4 h-4 text-gray-500" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreHorizontal className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing {incidents.length} of {incidents.length} incidents
        </p>
        <button className="text-sm font-medium text-[#1e3a5f] hover:underline">
          View All Reports →
        </button>
      </div>
    </motion.div>
  )
}
