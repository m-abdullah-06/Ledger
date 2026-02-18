import { Pencil, Trash2 } from 'lucide-react'
import { formatAmount } from '../../utils/currency'
import { formatDateShort } from '../../utils/dateUtils'
import { getCategoryByValue } from '../../constants/categories'
import clsx from 'clsx'

export default function TransactionCard({ transaction, defaultCurrency, onEdit, onDelete }) {
  const category = getCategoryByValue(transaction.category)
  const isIncome = transaction.type === 'income'

  return (
    <div className="glass-card p-4 flex items-center gap-4 hover:border-white/10 transition-all duration-200 animate-fade-in">
      {/* Category icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: category.color + '20' }}
      >
        {category.icon}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-white font-medium text-sm truncate">{category.label}</p>
          <span
            className={clsx(
              'font-mono font-semibold text-sm',
              isIncome ? 'text-emerald-neon' : 'text-coral-400'
            )}
          >
            {isIncome ? '+' : '-'}
            {formatAmount(transaction.convertedAmount, defaultCurrency)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <p className="text-slate-dim text-xs">{transaction.paymentMethod} · {formatDateShort(transaction.date)}</p>
          {transaction.notes && (
            <p className="text-slate-dim text-xs truncate max-w-32">{transaction.notes}</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={() => onEdit(transaction)}
          className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-dim hover:text-white transition-all"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onDelete(transaction.id)}
          className="w-7 h-7 rounded-lg hover:bg-coral-400/10 flex items-center justify-center text-slate-dim hover:text-coral-400 transition-all"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}
