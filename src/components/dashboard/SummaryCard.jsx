import clsx from 'clsx'

export default function SummaryCard({ title, amount, icon, trend, trendLabel, color = 'default', delay = 0 }) {
  const colors = {
    default: 'text-white',
    income: 'text-emerald-neon',
    expense: 'text-coral-400',
    balance: 'text-gold-400',
  }

  return (
    <div
      className="stat-card animate-slide-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-slate-dim uppercase tracking-wider">{title}</p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className={clsx('font-mono text-2xl font-semibold mt-1', colors[color])}>{amount}</p>
      {trend !== undefined && (
        <div className="flex items-center gap-1.5 mt-1">
          <span className={trend >= 0 ? 'text-emerald-neon' : 'text-coral-400'} style={{ fontSize: 11 }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}%
          </span>
          <span className="text-slate-dim text-xs">{trendLabel}</span>
        </div>
      )}
    </div>
  )
}
