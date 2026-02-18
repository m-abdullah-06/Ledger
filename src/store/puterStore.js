/**
 * puterStore.js
 *
 * Production-grade store using:
 *   - puter.auth  → sign-in / sign-out / session management
 *   - puter.kv    → cloud key-value storage (persists across devices)
 *
 * Falls back to localStorage if Puter SDK is not yet loaded.
 * State is stored as a single JSON blob under "ledger_v1_state".
 */

import { DEFAULT_EXCHANGE_RATES } from '../constants/currencies'

const KV_KEY = 'ledger_v1_state'

const hasPuter = () => typeof window !== 'undefined' && typeof window.puter !== 'undefined'

// ─── Storage adapter — puter.kv with localStorage fallback ────────────────
const storage = {
  async get(key) {
    if (hasPuter()) {
      try {
        const raw = await window.puter.kv.get(key)
        return raw ? JSON.parse(raw) : null
      } catch (e) {
        console.warn('[puterStore] puter.kv.get failed, falling back', e)
      }
    }
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  },

  async set(key, value) {
    const serialized = JSON.stringify(value)
    if (hasPuter()) {
      try {
        await window.puter.kv.set(key, serialized)
        localStorage.setItem(key, serialized) // keep local cache in sync
        return
      } catch (e) {
        console.warn('[puterStore] puter.kv.set failed, falling back', e)
      }
    }
    try { localStorage.setItem(key, serialized) } catch {}
  },

  async del(key) {
    if (hasPuter()) {
      try { await window.puter.kv.del(key) } catch {}
    }
    localStorage.removeItem(key)
  },
}

// ─── Default state ─────────────────────────────────────────────────────────
const DEFAULT_STATE = {
  auth: {
    isAuthenticated: false,
    user: { name: '', email: '', defaultCurrency: 'USD', uuid: null },
  },
  transactions: [],
  budgets: [],
  exchangeRates: DEFAULT_EXCHANGE_RATES,
  settings: { theme: 'dark', language: 'en', defaultCurrency: 'USD', notifications: true },
}

// ─── PuterStore ──────────────────────────────────────────────────────────
class PuterStore {
  constructor() {
    this._state = { ...DEFAULT_STATE }
    this._listeners = []
    this._initialized = false
    this._initPromise = this._initialize()
  }

  async _initialize() {
    try {
      if (hasPuter()) {
        const signedIn = await window.puter.auth.isSignedIn()
        if (signedIn) {
          const puterUser = await window.puter.auth.getUser()
          const saved = await storage.get(KV_KEY)
          if (saved) this._state = this._merge(saved)
          // Always sync auth from Puter session
          this._state.auth = {
            isAuthenticated: true,
            user: {
              name: puterUser.username || puterUser.email?.split('@')[0] || 'User',
              email: puterUser.email || '',
              uuid: puterUser.uuid || null,
              defaultCurrency: this._state.settings?.defaultCurrency || 'USD',
            },
          }
        } else {
          const local = this._localGet()
          if (local) this._state = this._merge(local)
        }
      } else {
        const local = this._localGet()
        if (local) this._state = this._merge(local)
      }
    } catch (e) {
      console.warn('[puterStore] init error', e)
      const local = this._localGet()
      if (local) this._state = this._merge(local)
    }
    this._initialized = true
    this._notify()
  }

  _localGet() {
    try {
      const raw = localStorage.getItem(KV_KEY)
      return raw ? JSON.parse(raw) : null
    } catch { return null }
  }

  _merge(saved) {
    return {
      ...DEFAULT_STATE, ...saved,
      auth: { ...DEFAULT_STATE.auth, ...(saved.auth || {}) },
      settings: { ...DEFAULT_STATE.settings, ...(saved.settings || {}) },
      exchangeRates: { ...DEFAULT_EXCHANGE_RATES, ...(saved.exchangeRates || {}) },
      transactions: Array.isArray(saved.transactions) ? saved.transactions : [],
      budgets: Array.isArray(saved.budgets) ? saved.budgets : [],
    }
  }

  ready() { return this._initPromise }
  isInitialized() { return this._initialized }

  _notify() { this._listeners.forEach((fn) => fn({ ...this._state })) }

  _update(updater) {
    this._state = updater({ ...this._state })
    this._notify()
    this._persist().catch((e) => console.error('[puterStore] persist error', e))
  }

  async _persist() {
    await storage.set(KV_KEY, this._state)
  }

  subscribe(listener) {
    this._listeners.push(listener)
    return () => { this._listeners = this._listeners.filter((l) => l !== listener) }
  }

  getState() { return this._state }

  // ─── Auth ────────────────────────────────────────────────────────────
  async signInWithPuter() {
    if (!hasPuter()) throw new Error('Puter SDK not loaded')
    await window.puter.auth.signIn()
    const puterUser = await window.puter.auth.getUser()
    const saved = await storage.get(KV_KEY)
    if (saved) this._state = this._merge(saved)
    this._state.auth = {
      isAuthenticated: true,
      user: {
        name: puterUser.username || puterUser.email?.split('@')[0] || 'User',
        email: puterUser.email || '',
        uuid: puterUser.uuid || null,
        defaultCurrency: this._state.settings?.defaultCurrency || 'USD',
      },
    }
    this._notify()
    await this._persist()
    return puterUser
  }

  login(user) {
    this._update((s) => ({
      ...s,
      auth: { isAuthenticated: true, user: { ...s.auth.user, ...user } },
      settings: { ...s.settings, defaultCurrency: user.defaultCurrency || s.settings.defaultCurrency },
    }))
  }

  async logout() {
    if (hasPuter()) {
      try { await window.puter.auth.signOut() } catch {}
    }
    // Only clear localStorage cache — never delete puter.kv data.
    // Cloud data stays in the user's Puter account and reloads on next sign-in.
    localStorage.removeItem(KV_KEY)
    this._state = { ...DEFAULT_STATE }
    this._notify()
  }

  updateProfile(data) {
    this._update((s) => ({ ...s, auth: { ...s.auth, user: { ...s.auth.user, ...data } } }))
  }

  // ─── Transactions ─────────────────────────────────────────────────────
  addTransaction(transaction) {
    this._update((s) => {
      const ns = { ...s, transactions: [transaction, ...s.transactions] }
      if (transaction.type === 'expense') {
        ns.budgets = s.budgets.map((b) =>
          b.category === transaction.category ? { ...b, spent: b.spent + transaction.convertedAmount } : b
        )
      }
      return ns
    })
  }

  updateTransaction(id, newData) {
    this._update((s) => {
      const old = s.transactions.find((t) => t.id === id)
      const updated = { ...old, ...newData }
      let budgets = [...s.budgets]
      if (old?.type === 'expense') {
        budgets = budgets.map((b) =>
          b.category === old.category ? { ...b, spent: Math.max(0, b.spent - old.convertedAmount) } : b
        )
      }
      if (updated.type === 'expense') {
        budgets = budgets.map((b) =>
          b.category === updated.category ? { ...b, spent: b.spent + updated.convertedAmount } : b
        )
      }
      return { ...s, transactions: s.transactions.map((t) => (t.id === id ? updated : t)), budgets }
    })
  }

  deleteTransaction(id) {
    this._update((s) => {
      const t = s.transactions.find((tx) => tx.id === id)
      let budgets = [...s.budgets]
      if (t?.type === 'expense') {
        budgets = budgets.map((b) =>
          b.category === t.category ? { ...b, spent: Math.max(0, b.spent - t.convertedAmount) } : b
        )
      }
      return { ...s, transactions: s.transactions.filter((tx) => tx.id !== id), budgets }
    })
  }

  // ─── Budgets ──────────────────────────────────────────────────────────
  setBudget(category, limit) {
    this._update((s) => {
      const exists = s.budgets.find((b) => b.category === category)
      const budgets = exists
        ? s.budgets.map((b) => (b.category === category ? { ...b, limit } : b))
        : [...s.budgets, { category, limit, spent: 0 }]
      return { ...s, budgets }
    })
  }

  deleteBudget(category) {
    this._update((s) => ({ ...s, budgets: s.budgets.filter((b) => b.category !== category) }))
  }

  recalculateBudgets() {
    this._update((s) => ({
      ...s,
      budgets: s.budgets.map((b) => ({
        ...b,
        spent: s.transactions
          .filter((t) => t.type === 'expense' && t.category === b.category)
          .reduce((sum, t) => sum + t.convertedAmount, 0),
      })),
    }))
  }

  // ─── Settings / Rates ─────────────────────────────────────────────────
  updateExchangeRates(rates) {
    this._update((s) => ({ ...s, exchangeRates: { ...s.exchangeRates, ...rates } }))
  }

  updateSettings(settings) {
    this._update((s) => {
      const ns = { ...s, settings: { ...s.settings, ...settings } }
      if (settings.defaultCurrency) {
        ns.auth = { ...s.auth, user: { ...s.auth.user, defaultCurrency: settings.defaultCurrency } }
      }
      return ns
    })
  }

  // ─── Selectors ────────────────────────────────────────────────────────
  getTransactions(filters = {}) {
    let txs = this._state.transactions
    if (filters.type) txs = txs.filter((t) => t.type === filters.type)
    if (filters.category) txs = txs.filter((t) => t.category === filters.category)
    if (filters.dateFrom) txs = txs.filter((t) => t.date >= filters.dateFrom)
    if (filters.dateTo) txs = txs.filter((t) => t.date <= filters.dateTo)
    if (filters.search) {
      const q = filters.search.toLowerCase()
      txs = txs.filter(
        (t) =>
          t.category.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q) ||
          t.paymentMethod.toLowerCase().includes(q)
      )
    }
    return txs
  }

  getSummary() {
    const { transactions } = this._state
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.convertedAmount, 0)
    const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.convertedAmount, 0)
    return { income, expense, balance: income - expense }
  }
}

export const puterStore = new PuterStore()
