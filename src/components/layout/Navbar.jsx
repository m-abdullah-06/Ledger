import { Menu, Plus, Bell } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import AddEditTransactionModal from '../transactions/AddEditTransactionModal'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

export default function Navbar({ onMenuToggle }) {
  const [showAddModal, setShowAddModal] = useState(false)
  const location = useLocation()
  const title = PAGE_TITLES[location.pathname] || 'Ledger'

  return (
    <>
      <header className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-obsidian-800/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden text-slate-dim hover:text-white transition-colors"
          >
            <Menu size={22} />
          </button>
          <h1 className="font-display text-xl font-semibold text-white">{title}</h1>
        </div>

        <div className="flex items-center gap-3">
          <button className="relative w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-dim hover:text-white transition-all">
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gold-400" />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
          >
            <Plus size={16} />
            <span className="hidden sm:block">Add Transaction</span>
          </button>
        </div>
      </header>

      {showAddModal && (
        <AddEditTransactionModal
          onClose={() => setShowAddModal(false)}
        />
      )}
    </>
  )
}
