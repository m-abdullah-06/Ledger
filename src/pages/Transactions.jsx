import { useState, useMemo } from 'react'
import { Search, Filter, Download, Plus } from 'lucide-react'
import TransactionTable from '../components/transactions/TransactionTable'
import TransactionCard from '../components/transactions/TransactionCard'
import AddEditTransactionModal from '../components/transactions/AddEditTransactionModal'
import { useTransactions, useCurrency } from '../hooks/useStore'
import { exportToCSV } from '../utils/csvExport'
import { ALL_CATEGORIES } from '../constants/categories'

export default function Transactions() {
  const { allTransactions, deleteTransaction } = useTransactions()
  const { defaultCurrency } = useCurrency()

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterDate, setFilterDate] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const filtered = useMemo(() => {
    let txs = [...allTransactions]

    if (filterType !== 'all') txs = txs.filter((t) => t.type === filterType)
    if (filterCategory !== 'all') txs = txs.filter((t) => t.category === filterCategory)
    if (search) {
      const q = search.toLowerCase()
      txs = txs.filter(
        (t) =>
          t.category.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q) ||
          t.paymentMethod.toLowerCase().includes(q)
      )
    }
    if (filterDate !== 'all') {
      const now = new Date()
      txs = txs.filter((t) => {
        const d = new Date(t.date)
        if (filterDate === 'week') {
          const w = new Date(now)
          w.setDate(now.getDate() - 7)
          return d >= w
        }
        if (filterDate === 'month') {
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
        }
        if (filterDate === 'year') return d.getFullYear() === now.getFullYear()
        return true
      })
    }

    return txs
  }, [allTransactions, search, filterType, filterCategory, filterDate])

  const handleEdit = (t) => {
    setEditTarget(t)
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (deleteConfirm === id) {
      deleteTransaction(id)
      setDeleteConfirm(null)
    } else {
      setDeleteConfirm(id)
      setTimeout(() => setDeleteConfirm(null), 3000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="section-title">Transactions</h2>
          <p className="text-slate-dim text-sm mt-1">{filtered.length} records found</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => exportToCSV(filtered)}
            className="btn-ghost flex items-center gap-2 text-sm py-2 px-4"
          >
            <Download size={15} />
            Export
          </button>
          <button
            onClick={() => { setEditTarget(null); setShowModal(true) }}
            className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
          >
            <Plus size={15} />
            Add
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-dim" />
          <input
            type="text"
            placeholder="Search transactions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-9 py-2"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="input-base py-2 w-auto"
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="input-base py-2 w-auto"
        >
          <option value="all">All Categories</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
          ))}
        </select>

        <select
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="input-base py-2 w-auto"
        >
          <option value="all">All Time</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      {/* Desktop table */}
      <div className="glass-card hidden md:block overflow-hidden">
        <TransactionTable
          transactions={filtered}
          defaultCurrency={defaultCurrency}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((t) => (
          <TransactionCard
            key={t.id}
            transaction={t}
            defaultCurrency={defaultCurrency}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-dim">
            <p className="text-4xl mb-3">🔍</p>
            <p>No transactions match your filters</p>
          </div>
        )}
      </div>

      {showModal && (
        <AddEditTransactionModal
          transaction={editTarget}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
        />
      )}
    </div>
  )
}
