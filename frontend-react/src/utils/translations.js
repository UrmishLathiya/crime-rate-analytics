// Translate technical ML terms to user-friendly language
export function translateRiskLevel(level) {
  const translations = {
    'High': 'High Alert',
    'Medium': 'Elevated Risk',
    'Low': 'Under Control'
  }
  return translations[level] || level
}

export function getRiskAction(level) {
  const actions = {
    'High': 'Deploy patrol immediately',
    'Medium': 'Increase surveillance',
    'Low': 'Maintain routine patrol'
  }
  return actions[level] || 'Monitor situation'
}

export function getRiskColor(level) {
  const colors = {
    'High': {
      bg: 'bg-red-50',
      border: 'border-red-500',
      text: 'text-red-700',
      badge: 'bg-red-500',
      pulse: true
    },
    'Medium': {
      bg: 'bg-amber-50',
      border: 'border-amber-500',
      text: 'text-amber-700',
      badge: 'bg-amber-500',
      pulse: false
    },
    'Low': {
      bg: 'bg-green-50',
      border: 'border-green-500',
      text: 'text-green-700',
      badge: 'bg-green-500',
      pulse: false
    }
  }
  return colors[level] || colors['Low']
}

export function translateTrend(value, previousValue) {
  if (!previousValue) return 'Stable'
  const change = ((value - previousValue) / previousValue) * 100
  
  if (change > 10) return 'Rising sharply'
  if (change > 5) return 'Increasing'
  if (change > 0) return 'Slight increase'
  if (change > -5) return 'Slight decrease'
  if (change > -10) return 'Decreasing'
  return 'Dropping sharply'
}

export function getTrendIcon(trend) {
  if (trend.includes('Rising') || trend.includes('Increasing') || trend.includes('increase')) {
    return '↑'
  }
  if (trend.includes('Dropping') || trend.includes('Decreasing') || trend.includes('decrease')) {
    return '↓'
  }
  return '→'
}

export function getTrendColor(trend) {
  if (trend.includes('Rising') || trend.includes('Increasing') || trend.includes('increase')) {
    return 'text-red-600'
  }
  if (trend.includes('Dropping') || trend.includes('Decreasing') || trend.includes('decrease')) {
    return 'text-green-600'
  }
  return 'text-gray-600'
}

export function formatNumber(num) {
  if (typeof num !== 'number') return num
  return Math.round(num).toLocaleString()
}

export function generateInsight(data) {
  const insights = []
  
  if (data.riskLevel === 'High') {
    insights.push({
      type: 'critical',
      message: 'High-risk area detected. Immediate action required.',
      action: 'Deploy patrol units now'
    })
  }
  
  if (data.trend === 'Rising sharply') {
    insights.push({
      type: 'warning',
      message: 'Crime activity is increasing rapidly.',
      action: 'Request additional resources'
    })
  }
  
  if (data.nightCrimes > 40) {
    insights.push({
      type: 'info',
      message: 'High night-time crime activity.',
      action: 'Strengthen night patrols'
    })
  }
  
  if (data.weekendCrimes > 35) {
    insights.push({
      type: 'info',
      message: 'Weekend crime spike detected.',
      action: 'Schedule extra weekend coverage'
    })
  }
  
  return insights
}

// Convert forecast data to simple insights
export function generateForecastInsights(forecastData, bestModel) {
  if (!forecastData || forecastData.length === 0) return []
  
  const insights = []
  const lastValue = forecastData[forecastData.length - 1]?.[bestModel] || 0
  const firstValue = forecastData[0]?.[bestModel] || 0
  
  const trend = firstValue ? ((lastValue - firstValue) / firstValue) * 100 : 0
  
  if (trend > 15) {
    insights.push({
      type: 'critical',
      icon: '🚨',
      message: 'Crime expected to rise significantly',
      action: 'Plan resource increase'
    })
  } else if (trend > 5) {
    insights.push({
      type: 'warning',
      icon: '⚠️',
      message: 'Slight increase expected',
      action: 'Monitor closely'
    })
  } else if (trend < -10) {
    insights.push({
      type: 'success',
      icon: '✅',
      message: 'Crime expected to decrease',
      action: 'Maintain current strategy'
    })
  } else {
    insights.push({
      type: 'info',
      icon: 'ℹ️',
      message: 'Crime levels expected to remain stable',
      action: 'Continue routine operations'
    })
  }
  
  return insights
}
