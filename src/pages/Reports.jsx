import { useMemo, useState } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line, CartesianGrid, Legend
} from 'recharts'
import { useTransactions, useCurrency } from '../hooks/useStore'
import { groupByMonth, groupByCategory, filterByDateRange } from '../utils/dateUtils'
import { getCategoryByValue } from '../constants/categories'
import { exportToCSV } from '../utils/csvExport'
import { Download } from 'lucide-react'
import { formatAmount } from '../utils/currency'
import clsx from 'clsx'

const DATE_RANGES = [
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'All Time', value: 'all' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-sm border border-white/10 space-y-1">
        {label && <p className="text-slate-dim text-xs">{label}</p>}
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: {Number(p.value).toFixed(2)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Reports() {
  const { allTransactions } = useTransactions()
  const { defaultCurrency } = useCurrency()
  const [dateRange, setDateRange] = useState('month')

  const filtered = useMemo(
    () => filterByDateRange(allTransactions, dateRange),
    [allTransactions, dateRange]
  )

  const monthlyData = useMemo(() => groupByMonth(allTransactions).slice(-12), [allTransactions])
  const categoryData = useMemo(() => groupByCategory(filtered), [filtered])

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.convertedAmount, 0)
  const totalExpense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.convertedAmount, 0)
  const savingsRate = totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="section-title">Reports</h2>
          <p className="text-slate-dim text-sm mt-1">Visual insights into your finances</p>
        </div>
        <button
          onClick={() => exportToCSV(filtered, 'report')}
          className="btn-ghost flex items-center gap-2 text-sm py-2 px-4"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Date range selector */}
      <div className="flex gap-2 p-1 bg-obsidian-800 rounded-xl w-fit">
        {DATE_RANGES.map((r) => (
          <button
            key={r.value}
            onClick={() => setDateRange(r.value)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
              dateRange === r.value
                ? 'bg-gold-500 text-obsidian-900'
                : 'text-slate-dim hover:text-white'
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="text-xs text-slate-dim uppercase tracking-wider">Income</p>
          <p className="font-mono text-xl text-emerald-neon font-semibold mt-1">
            {formatAmount(totalIncome, defaultCurrency)}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-dim uppercase tracking-wider">Expenses</p>
          <p className="font-mono text-xl text-coral-400 font-semibold mt-1">
            {formatAmount(totalExpense, defaultCurrency)}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-dim uppercase tracking-wider">Savings Rate</p>
          <p className={clsx('font-mono text-xl font-semibold mt-1', Number(savingsRate) >= 0 ? 'text-gold-400' : 'text-coral-400')}>
            {savingsRate}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly trend */}
        <div className="glass-card p-6">
          <h3 className="font-display text-base font-semibold text-white mb-5">Monthly Trend</h3>
          {monthlyData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-slate-dim text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#A8B3CF', fontSize: 12 }} />
                <Line type="monotone" dataKey="income" stroke="#00F5A0" strokeWidth={2} dot={{ fill: '#00F5A0', r: 3 }} name="Income" />
                <Line type="monotone" dataKey="expense" stroke="#FF6B6B" strokeWidth={2} dot={{ fill: '#FF6B6B', r: 3 }} name="Expense" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Spending categories pie */}
        <div className="glass-card p-6">
          <h3 className="font-display text-base font-semibold text-white mb-5">Spending Categories</h3>
          {categoryData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-slate-dim text-sm">No expense data</div>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={2} stroke="rgba(0,0,0,0.3)">
                    {categoryData.map((entry) => {
                      const cat = getCategoryByValue(entry.name)
                      return <Cell key={entry.name} fill={cat.color} />
                    })}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2 overflow-y-auto max-h-52">
                {categoryData
                  .sort((a, b) => b.value - a.value)
                  .map((entry) => {
                    const cat = getCategoryByValue(entry.name)
                    const total = categoryData.reduce((s, e) => s + e.value, 0)
                    const pct = total > 0 ? ((entry.value / total) * 100).toFixed(1) : 0
                    return (
                      <div key={entry.name} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                        <span className="text-slate-light text-xs flex-1 truncate">{cat.label}</span>
                        <span className="text-slate-dim text-xs font-mono">{pct}%</span>
                      </div>
                    )
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Income vs Expense Bar Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="font-display text-base font-semibold text-white mb-5">Income vs Expenses by Month</h3>
          {monthlyData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-slate-dim text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} width={55} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#A8B3CF', fontSize: 12 }} />
                <Bar dataKey="income" fill="#00F5A0" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#FF6B6B" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
