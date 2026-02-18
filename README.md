# 💰 Ledger - Manage Your Finances. Your Way.

A fully client-side, serverless expense tracker built with React + Vite + Tailwind CSS, powered by a Puter.js-compatible state management system backed by localStorage.

## ✨ Features

- **Multi-currency support** — 20+ currencies with conversion
- **Income & Expense tracking** — categorized transactions
- **Budget management** — per-category limits with progress bars
- **Reports & Charts** — pie, bar, and line charts via Recharts
- **Offline-first** — all data stored locally, no backend needed
- **CSV export** — download your financial data anytime
- **Responsive** — works beautifully on desktop and mobile
- **Dark luxury theme** — elegant obsidian + gold design system

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## 📁 Folder Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Layout.jsx          # Main layout with sidebar + navbar
│   │   ├── Sidebar.jsx         # Navigation sidebar
│   │   └── Navbar.jsx          # Top navbar with quick add
│   ├── ui/
│   │   ├── Modal.jsx           # Reusable modal dialog
│   │   ├── Input.jsx           # Input, Select, Textarea
│   │   ├── Alert.jsx           # Notification alerts
│   │   ├── BudgetProgressBar.jsx
│   │   └── CurrencySelector.jsx
│   ├── transactions/
│   │   ├── TransactionTable.jsx    # Desktop table view
│   │   ├── TransactionCard.jsx     # Mobile card view
│   │   └── AddEditTransactionModal.jsx
│   ├── charts/                 # (extend with custom chart wrappers)
│   └── dashboard/
│       ├── SummaryCard.jsx
│       └── RecentTransactions.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Transactions.jsx
│   ├── Budgets.jsx
│   ├── Reports.jsx
│   └── Settings.jsx
├── store/
│   └── puterStore.js           # Central Puter.js-compatible store
├── hooks/
│   └── useStore.js             # React hooks wrapping the store
├── utils/
│   ├── currency.js             # Currency conversion helpers
│   ├── dateUtils.js            # Date formatting & filtering
│   ├── csvExport.js            # CSV download utility
│   └── uuid.js                 # UUID generator
├── constants/
│   ├── categories.js           # Expense & income categories
│   ├── currencies.js           # Currency list & default rates
│   └── paymentMethods.js       # Payment method options
└── styles/
    └── globals.css             # Tailwind + custom CSS
```

## 🔌 Puter.js Integration

The `puterStore.js` is architected to be a drop-in replacement for Puter.js KV store.
To migrate from localStorage to Puter.js cloud sync:

```js
// In puterStore.js, replace the storage adapter:
const storage = {
  get: async (key) => {
    const result = await puter.kv.get(key);
    return result ? JSON.parse(result) : null;
  },
  set: async (key, value) => {
    await puter.kv.set(key, JSON.stringify(value));
  },
};
```

## 🌍 Multi-Currency

Exchange rates are stored in state and default to static values. To enable live rates:

1. Get an API key from [exchangerate-api.com](https://exchangerate-api.com)
2. Fetch rates on app load and call `store.updateExchangeRates(rates)`
3. Schedule periodic refresh for real-time accuracy

## 📊 State Structure

```js
{
  auth: {
    isAuthenticated: false,
    user: { name, email, defaultCurrency }
  },
  transactions: [{
    id, type, amount, currency, convertedAmount,
    category, paymentMethod, date, notes
  }],
  budgets: [{ category, limit, spent }],
  exchangeRates: { USD: 1, EUR: 0.92, ... },
  settings: { theme, language, defaultCurrency, notifications }
}
```

## 🛠️ Tech Stack

| Layer     | Technology                       |
| --------- | -------------------------------- |
| Framework | React 18 + Vite                  |
| Styling   | Tailwind CSS                     |
| Routing   | React Router v6                  |
| Charts    | Recharts                         |
| State     | Custom PuterStore (localStorage) |
| Icons     | Lucide React                     |
| Fonts     | Playfair Display + DM Sans       |

## 🔮 Roadmap

- [ ] Live exchange rate API integration
- [ ] Recurring transactions
- [ ] PDF export
- [ ] PWA / service worker for true offline
- [ ] Multi-user / family sharing via Puter.js cloud sync
- [ ] AI auto-categorization via Claude API
- [ ] Push notifications for budget alerts
