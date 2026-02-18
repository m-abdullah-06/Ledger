import { useState } from 'react'
import { Plus, Target } from 'lucide-react'
import BudgetProgressBar from '../components/ui/BudgetProgressBar'
import Modal from '../components/ui/Modal'
import { useBudgets, useCurrency } from '../hooks/useStore'
import { EXPENSE_CATEGORIES } from '../constants/categories'
import { Input, Select } from '../components/ui/Input'

function SetBudgetModal({ onClose, existing }) {
  const { setBudget } = useBudgets()
  const [form, setForm] = useState({
    category: existing?.category || 'Food',
    limit: existing?.limit ? String(existing.limit) : '',
  })
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const limit = parseFloat(form.limit)
    if (!limit || limit <= 0) {
      setError('Enter a valid limit amount')
      return
    }
    setBudget(form.category, limit)
    onClose()
  }

  return (
    <Modal title={existing ? 'Edit Budget' : 'Set Budget'} onClose={onClose} size="sm">
      <div className="space-y-4">
        <Select
          label="Category"
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          disabled={!!existing}
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.icon} {c.label}</option>
          ))}
        </Select>
        <Input
          label="Monthly Limit"
          type="number"
          placeholder="500"
          value={form.limit}
          onChange={(e) => setForm((f) => ({ ...f, limit: e.target.value }))}
          error={error}
          min="1"
          step="1"
        />
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSubmit} className="btn-primary flex-1">
            {existing ? 'Update Budget' : 'Set Budget'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default function Budgets() {
  const { budgets, deleteBudget } = useBudgets()
  const { defaultCurrency } = useCurrency()
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const totalBudgeted = budgets.reduce((s, b) => s + b.limit, 0)
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0)
  const overBudget = budgets.filter((b) => b.spent > b.limit)

  const handleEdit = (budget) => {
    setEditTarget(budget)
    setShowModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="section-title">Budgets</h2>
          <p className="text-slate-dim text-sm mt-1">
            {budgets.length} categories budgeted
          </p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowModal(true) }}
          className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
        >
          <Plus size={15} />
          Set Budget
        </button>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-xs font-medium text-slate-dim uppercase tracking-wider">Total Budgeted</p>
          <p className="font-mono text-xl font-semibold text-white mt-1">
            {totalBudgeted.toLocaleString()} {defaultCurrency}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-medium text-slate-dim uppercase tracking-wider">Total Spent</p>
          <p className="font-mono text-xl font-semibold text-coral-400 mt-1">
            {totalSpent.toLocaleString(undefined, { maximumFractionDigits: 0 })} {defaultCurrency}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-medium text-slate-dim uppercase tracking-wider">Over Budget</p>
          <p className={`font-mono text-xl font-semibold mt-1 ${overBudget.length ? 'text-coral-400' : 'text-emerald-neon'}`}>
            {overBudget.length} {overBudget.length === 1 ? 'category' : 'categories'}
          </p>
        </div>
      </div>

      {/* Budgets list */}
      {budgets.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-24 text-center">
          <Target size={48} className="text-slate-dim mb-4" />
          <p className="text-white font-medium text-lg">No budgets set</p>
          <p className="text-slate-dim text-sm mt-1 mb-6">
            Set spending limits per category to stay on track
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={16} />
            Set Your First Budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => (
            <BudgetProgressBar
              key={b.category}
              budget={b}
              currency={defaultCurrency}
              onEdit={handleEdit}
              onDelete={deleteBudget}
            />
          ))}
        </div>
      )}

      {showModal && (
        <SetBudgetModal
          existing={editTarget}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
        />
      )}
    </div>
  )
}
