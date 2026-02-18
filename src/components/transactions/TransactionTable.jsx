import { Pencil, Trash2 } from 'lucide-react'
import { formatAmount } from '../../utils/currency'
import { formatDate } from '../../utils/dateUtils'
import { getCategoryByValue } from '../../constants/categories'
import clsx from 'clsx'

export default function TransactionTable({ transactions, defaultCurrency, onEdit, onDelete }) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="text-5xl mb-4">📊</span>
        <p className="text-white font-medium">No transactions yet</p>
        <p className="text-slate-dim text-sm mt-1">Add your first transaction to get started</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/5">
            {['Date', 'Category', 'Type', 'Amount', 'Payment', 'Notes', ''].map((h) => (
              <th
                key={h}
                className="text-left text-xs font-medium text-slate-dim uppercase tracking-wider px-4 py-3"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => {
            const category = getCategoryByValue(t.category)
            const isIncome = t.type === 'income'
            return (
              <tr key={t.id} className="table-row">
                <td className="px-4 py-3.5 text-slate-light text-sm font-mono">
                  {formatDate(t.date)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{category.icon}</span>
                    <span className="text-white text-sm">{category.label}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className={isIncome ? 'badge-income' : 'badge-expense'}>
                    {t.type}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={clsx(
                      'font-mono font-semibold text-sm',
                      isIncome ? 'text-emerald-neon' : 'text-coral-400'
                    )}
                  >
                    {isIncome ? '+' : '-'}
                    {formatAmount(t.convertedAmount, defaultCurrency)}
                  </span>
                  {t.currency !== defaultCurrency && (
                    <p className="text-slate-dim text-xs">
                      {formatAmount(t.amount, t.currency)}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3.5 text-slate-light text-sm">{t.paymentMethod}</td>
                <td className="px-4 py-3.5 text-slate-dim text-sm max-w-40 truncate">
                  {t.notes || '—'}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEdit(t)}
                      className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-dim hover:text-white transition-all"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => onDelete(t.id)}
                      className="w-7 h-7 rounded-lg hover:bg-coral-400/10 flex items-center justify-center text-slate-dim hover:text-coral-400 transition-all"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
