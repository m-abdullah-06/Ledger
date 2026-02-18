import { formatDate } from './dateUtils'

export const exportToCSV = (transactions, filename = 'transactions') => {
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Currency', 'Converted Amount', 'Payment Method', 'Notes']
  const rows = transactions.map((t) => [
    formatDate(t.date),
    t.type,
    t.category,
    t.amount,
    t.currency,
    t.convertedAmount.toFixed(2),
    t.paymentMethod,
    t.notes || '',
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}
