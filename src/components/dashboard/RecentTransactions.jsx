import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { formatAmount } from '../../utils/currency'
import { formatDateShort } from '../../utils/dateUtils'
import { getCategoryByValue } from '../../constants/categories'
import clsx from 'clsx'

export default function RecentTransactions({ transactions, defaultCurrency }) {
  const recent = transactions.slice(0, 8)

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <h2 className="font-display text-base font-semibold text-white">Recent Transactions</h2>
        <Link
          to="/transactions"
          className="flex items-center gap-1 text-gold-400 text-xs hover:text-gold-300 transition-colors"
        >
          View all <ChevronRight size={13} />
        </Link>
      </div>
      <div className="divide-y divide-white/5">
        {recent.length === 0 && (
          <p className="text-slate-dim text-sm text-center py-10">No transactions yet</p>
        )}
        {recent.map((t, i) => {
          const category = getCategoryByValue(t.category)
          const isIncome = t.type === 'income'
          return (
            <div
              key={t.id}
              className="flex items-center gap-4 px-6 py-3.5 hover:bg-white/3 transition-colors animate-fade-in"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                style={{ backgroundColor: category.color + '20' }}
              >
                {category.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium">{category.label}</p>
                <p className="text-slate-dim text-xs">{formatDateShort(t.date)}</p>
              </div>
              <span
                className={clsx('font-mono text-sm font-semibold', isIncome ? 'text-emerald-neon' : 'text-coral-400')}
              >
                {isIncome ? '+' : '-'}
                {formatAmount(t.convertedAmount, defaultCurrency)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
