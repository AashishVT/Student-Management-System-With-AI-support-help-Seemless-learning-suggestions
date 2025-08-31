/**
 * Utility functions for formatting data display.
 * Centralized formatting logic for consistent UI presentation.
 */

export function formatGPA(gpa: number): string {
  return gpa.toFixed(2)
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'relative' = 'short'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date

  switch (format) {
    case 'long':
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    case 'relative':
      return formatRelativeTime(dateObj)
    default:
      return dateObj.toLocaleDateString()
  }
}

export function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMinutes = Math.floor(diffMs / (1000 * 60))

  if (diffDays > 7) {
    return date.toLocaleDateString()
  } else if (diffDays > 0) {
    return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  } else if (diffMinutes > 0) {
    return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`
  } else {
    return 'Just now'
  }
}

export function formatNumber(num: number, decimals: number = 0): string {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%'
  const percentage = (value / total) * 100
  return `${percentage.toFixed(1)}%`
}

export function formatCredits(credits: number): string {
  return `${credits} credit${credits === 1 ? '' : 's'}`
}

export function formatStudentName(firstName: string, lastName: string, format: 'full' | 'last-first' | 'initials' = 'full'): string {
  switch (format) {
    case 'last-first':
      return `${lastName}, ${firstName}`
    case 'initials':
      return `${firstName[0]}${lastName[0]}`
    default:
      return `${firstName} ${lastName}`
  }
}

export function formatCourseCode(code: string): string {
  return code.toUpperCase()
}

export function formatSchedule(days: string[], time: string): string {
  const shortDays = days.map(day => {
    switch (day.toLowerCase()) {
      case 'monday': return 'Mon'
      case 'tuesday': return 'Tue'
      case 'wednesday': return 'Wed'
      case 'thursday': return 'Thu'
      case 'friday': return 'Fri'
      case 'saturday': return 'Sat'
      case 'sunday': return 'Sun'
      default: return day.slice(0, 3)
    }
  })
  
  return `${shortDays.join(', ')} ${time}`
}