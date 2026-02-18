export const EXPENSE_CATEGORIES = [
  { label: 'Food & Dining', value: 'Food', icon: '🍽️', color: '#EFC94C' },
  { label: 'Transport', value: 'Transport', icon: '🚗', color: '#4FC3F7' },
  { label: 'Shopping', value: 'Shopping', icon: '🛍️', color: '#CE93D8' },
  { label: 'Entertainment', value: 'Entertainment', icon: '🎬', color: '#FF8A65' },
  { label: 'Health', value: 'Health', icon: '💊', color: '#A5D6A7' },
  { label: 'Utilities', value: 'Utilities', icon: '⚡', color: '#FFF176' },
  { label: 'Rent / Housing', value: 'Housing', icon: '🏠', color: '#80CBC4' },
  { label: 'Travel', value: 'Travel', icon: '✈️', color: '#90CAF9' },
  { label: 'Education', value: 'Education', icon: '📚', color: '#FFCC02' },
  { label: 'Personal Care', value: 'Personal', icon: '💆', color: '#F48FB1' },
  { label: 'Subscriptions', value: 'Subscriptions', icon: '📱', color: '#B39DDB' },
  { label: 'Other', value: 'Other', icon: '📦', color: '#90A4AE' },
]

export const INCOME_CATEGORIES = [
  { label: 'Salary', value: 'Salary', icon: '💼', color: '#00F5A0' },
  { label: 'Freelance', value: 'Freelance', icon: '💻', color: '#4FC3F7' },
  { label: 'Investment', value: 'Investment', icon: '📈', color: '#EFC94C' },
  { label: 'Business', value: 'Business', icon: '🏢', color: '#CE93D8' },
  { label: 'Rental Income', value: 'Rental', icon: '🏘️', color: '#80CBC4' },
  { label: 'Gift', value: 'Gift', icon: '🎁', color: '#F48FB1' },
  { label: 'Other Income', value: 'OtherIncome', icon: '💰', color: '#90A4AE' },
]

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]

export const getCategoryByValue = (value) =>
  ALL_CATEGORIES.find((c) => c.value === value) || { label: value, icon: '📦', color: '#90A4AE' }
