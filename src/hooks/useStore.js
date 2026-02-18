import { useState, useEffect } from 'react'
import { puterStore } from '../store/puterStore'

// ─── Core hook ─────────────────────────────────────────────────────────────
export const useStore = () => {
  const [state, setState] = useState(() => puterStore.getState())
  const [initialized, setInitialized] = useState(() => puterStore.isInitialized())

  useEffect(() => {
    // If not yet initialized, wait for it
    if (!puterStore.isInitialized()) {
      puterStore.ready().then(() => {
        setState({ ...puterStore.getState() })
        setInitialized(true)
      })
    }

    const unsubscribe = puterStore.subscribe((newState) => {
      setState({ ...newState })
      if (!initialized) setInitialized(true)
    })

    return unsubscribe
  }, [])

  return { state, store: puterStore, initialized }
}

// ─── Auth hook ─────────────────────────────────────────────────────────────
export const useAuth = () => {
  const { state, store, initialized } = useStore()
  return {
    auth: state.auth,
    isAuthenticated: state.auth.isAuthenticated,
    user: state.auth.user,
    initialized,
    signInWithPuter: () => store.signInWithPuter(),
    login: (user) => store.login(user),
    logout: () => store.logout(),
    updateProfile: (data) => store.updateProfile(data),
  }
}

// ─── Transactions hook ─────────────────────────────────────────────────────
export const useTransactions = (filters = {}) => {
  const { state, store } = useStore()
  return {
    transactions: store.getTransactions(filters),
    allTransactions: state.transactions,
    summary: store.getSummary(),
    addTransaction: (t) => store.addTransaction(t),
    updateTransaction: (id, data) => store.updateTransaction(id, data),
    deleteTransaction: (id) => store.deleteTransaction(id),
  }
}

// ─── Budgets hook ──────────────────────────────────────────────────────────
export const useBudgets = () => {
  const { state, store } = useStore()
  return {
    budgets: state.budgets,
    setBudget: (category, limit) => store.setBudget(category, limit),
    deleteBudget: (category) => store.deleteBudget(category),
    recalculateBudgets: () => store.recalculateBudgets(),
  }
}

// ─── Currency hook ─────────────────────────────────────────────────────────
export const useCurrency = () => {
  const { state, store } = useStore()
  return {
    exchangeRates: state.exchangeRates,
    defaultCurrency: state.settings.defaultCurrency,
    updateExchangeRates: (rates) => store.updateExchangeRates(rates),
  }
}

// ─── Settings hook ─────────────────────────────────────────────────────────
export const useSettings = () => {
  const { state, store } = useStore()
  return {
    settings: state.settings,
    updateSettings: (s) => store.updateSettings(s),
  }
}
