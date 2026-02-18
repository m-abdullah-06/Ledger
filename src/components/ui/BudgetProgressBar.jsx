import clsx from 'clsx'
import { formatAmount } from '../../utils/currency'
import { getCategoryByValue } from '../../constants/categories'

export default function BudgetProgressBar({ budget, currency, onEdit, onDelete }) {
  const percent = budget.limit > 0 ? Math.min((budget.spent / budget.limit) * 100, 100) : 0
  const isOver = budget.spent > budget.limit
  const isWarning = percent >= 80 && !isOver
  const remaining = budget.limit - budget.spent
  const category = getCategoryByValue(budget.category)

  const barColor = isOver
    ? 'bg-coral-500'
    : isWarning
    ? 'bg-gold-400'
    : 'bg-emerald-neon'

  return (
    <div className="glass-card p-5 hover:border-white/10 transition-all duration-300 animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{category.icon}</span>
          <div>
            <p className="text-white font-medium text-sm">{category.label}</p>
            <p className="text-slate-dim text-xs">
              {formatAmount(budget.spent, currency)} of {formatAmount(budget.limit, currency)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={clsx(
              'text-xs font-mono font-medium px-2 py-0.5 rounded-full',
              isOver
                ? 'badge-expense'
                : isWarning
                ? 'bg-gold-500/10 text-gold-400 border border-gold-500/20'
                : 'badge-income'
            )}
          >
            {percent.toFixed(0)}%
          </span>
          {onEdit && (
            <button
              onClick={() => onEdit(budget)}
              className="text-xs text-slate-dim hover:text-white transition-colors px-2 py-0.5 rounded-lg hover:bg-white/5"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(budget.category)}
              className="text-xs text-coral-400 hover:text-coral-400 px-2 py-0.5 rounded-lg hover:bg-coral-400/10 transition-all"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className={clsx('h-full rounded-full transition-all duration-500', barColor)}
          style={{ width: `${percent}%` }}
        />
      </div>

      {isOver && (
        <p className="text-coral-400 text-xs mt-2">
          Over budget by {formatAmount(Math.abs(remaining), currency)}
        </p>
      )}
      {!isOver && (
        <p className="text-slate-dim text-xs mt-2">
          {formatAmount(remaining, currency)} remaining
        </p>
      )}
    </div>
  )
}
