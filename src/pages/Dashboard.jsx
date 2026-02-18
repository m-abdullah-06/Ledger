import { useMemo } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import SummaryCard from '../components/dashboard/SummaryCard'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import { useTransactions, useCurrency, useBudgets } from '../hooks/useStore'
import { useAuth } from '../hooks/useStore'
import { formatAmount } from '../utils/currency'
import { groupByMonth, groupByCategory, filterByDateRange } from '../utils/dateUtils'
import { getCategoryByValue } from '../constants/categories'
import BudgetProgressBar from '../components/ui/BudgetProgressBar'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

const CUSTOM_TOOLTIP = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 text-sm text-white border border-white/10">
        {payload[0].name}: {payload[0].value?.toFixed(2)}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { user } = useAuth()
  const { allTransactions, summary } = useTransactions()
  const { defaultCurrency } = useCurrency()
  const { budgets } = useBudgets()

  const monthlyData = useMemo(() => groupByMonth(allTransactions).slice(-6), [allTransactions])
  const categoryData = useMemo(
    () => groupByCategory(filterByDateRange(allTransactions, 'month')),
    [allTransactions]
  )
  const topBudgets = budgets.slice(0, 3)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display text-3xl font-bold text-white">
          {greeting}, {user?.name?.split(' ')[0] || 'there'} 👋
        </h2>
        <p className="text-slate-dim mt-1">Here's your financial overview for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Income"
          amount={formatAmount(summary.income, defaultCurrency)}
          icon="💰"
          color="income"
          delay={0}
        />
        <SummaryCard
          title="Total Expenses"
          amount={formatAmount(summary.expense, defaultCurrency)}
          icon="💸"
          color="expense"
          delay={100}
        />
        <SummaryCard
          title="Net Balance"
          amount={formatAmount(Math.abs(summary.balance), defaultCurrency)}
          icon={summary.balance >= 0 ? '📈' : '📉'}
          color="balance"
          delay={200}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Bar Chart */}
        <div className="glass-card p-6">
          <h3 className="font-display text-base font-semibold text-white mb-4">Income vs Expenses</h3>
          {monthlyData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-dim text-sm">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData} barGap={4}>
                <XAxis dataKey="label" tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6B7799', fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
                <Tooltip content={<CUSTOM_TOOLTIP />} />
                <Bar dataKey="income" fill="#00F5A0" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#FF6B6B" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Pie Chart */}
        <div className="glass-card p-6">
          <h3 className="font-display text-base font-semibold text-white mb-4">Spending by Category</h3>
          {categoryData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-dim text-sm">
              No expense data this month
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="rgba(0,0,0,0.3)"
                  >
                    {categoryData.map((entry) => {
                      const cat = getCategoryByValue(entry.name)
                      return <Cell key={entry.name} fill={cat.color} />
                    })}
                  </Pie>
                  <Tooltip content={<CUSTOM_TOOLTIP />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2 overflow-y-auto max-h-48">
                {categoryData.map((entry) => {
                  const cat = getCategoryByValue(entry.name)
                  const total = categoryData.reduce((s, e) => s + e.value, 0)
                  const pct = total > 0 ? ((entry.value / total) * 100).toFixed(0) : 0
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
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent transactions */}
        <RecentTransactions transactions={allTransactions} defaultCurrency={defaultCurrency} />

        {/* Budget overview */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
            <h2 className="font-display text-base font-semibold text-white">Budget Overview</h2>
            <Link to="/budgets" className="flex items-center gap-1 text-gold-400 text-xs hover:text-gold-300 transition-colors">
              Manage <ChevronRight size={13} />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {topBudgets.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-dim text-sm">No budgets set yet</p>
                <Link to="/budgets" className="text-gold-400 text-sm hover:text-gold-300 transition-colors mt-2 inline-block">
                  Set a budget →
                </Link>
              </div>
            ) : (
              topBudgets.map((b) => (
                <BudgetProgressBar key={b.category} budget={b} currency={defaultCurrency} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
