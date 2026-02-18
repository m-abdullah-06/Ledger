export const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const formatDateShort = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const getTodayStr = () => {
  return new Date().toISOString().split('T')[0]
}

export const getCurrentMonth = () => {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

export const filterByDateRange = (transactions, range) => {
  const now = new Date()
  return transactions.filter((t) => {
    const date = new Date(t.date)
    switch (range) {
      case 'week': {
        const weekAgo = new Date(now)
        weekAgo.setDate(now.getDate() - 7)
        return date >= weekAgo
      }
      case 'month':
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
      case 'year':
        return date.getFullYear() === now.getFullYear()
      case 'all':
      default:
        return true
    }
  })
}

export const groupByMonth = (transactions) => {
  const groups = {}
  transactions.forEach((t) => {
    const date = new Date(t.date)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    if (!groups[key]) groups[key] = { key, label, income: 0, expense: 0 }
    if (t.type === 'income') groups[key].income += t.convertedAmount
    else groups[key].expense += t.convertedAmount
  })
  return Object.values(groups).sort((a, b) => a.key.localeCompare(b.key))
}

export const groupByCategory = (transactions) => {
  const groups = {}
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      if (!groups[t.category]) groups[t.category] = 0
      groups[t.category] += t.convertedAmount
    })
  return Object.entries(groups).map(([name, value]) => ({ name, value }))
}
