import { getCurrencySymbol } from '../constants/currencies'

export const convertCurrency = (amount, fromCurrency, toCurrency, rates) => {
  if (fromCurrency === toCurrency) return amount
  const fromRate = rates[fromCurrency] || 1
  const toRate = rates[toCurrency] || 1
  // Convert to USD first, then to target
  const usdAmount = amount / fromRate
  return usdAmount * toRate
}

export const formatCurrency = (amount, currencyCode, rates = null) => {
  const symbol = getCurrencySymbol(currencyCode)
  const formatted = Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${symbol}${formatted}`
}

export const formatAmount = (amount, currency) => {
  const symbol = getCurrencySymbol(currency)
  return `${symbol}${Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
