import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, Target, BarChart3,
  Settings, X, TrendingUp, LogOut, Cloud, CloudOff,
} from 'lucide-react'
import { useAuth } from '../../hooks/useStore'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/budgets', icon: Target, label: 'Budgets' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

const hasPuter = () => typeof window !== 'undefined' && typeof window.puter !== 'undefined'

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const isPuterUser = !!user?.uuid   // uuid only set when signed in via Puter

  const handleLogout = async () => {
    await logout()
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 left-0 h-full w-64 z-50 flex flex-col',
          'bg-obsidian-800 border-r border-white/5',
          'transition-transform duration-300 ease-in-out',
          'lg:translate-x-0 lg:relative lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gold-500 flex items-center justify-center">
              <TrendingUp size={16} className="text-obsidian-900" />
            </div>
            <span className="font-display text-xl font-semibold text-white">Ledger</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-dim hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={clsx('nav-link', isActive && 'active')}
              >
                <Icon size={18} />
                <span>{label}</span>
                {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold-400" />}
              </NavLink>
            )
          })}
        </nav>

        {/* User / cloud status */}
        <div className="px-4 py-4 border-t border-white/5">
          {/* Cloud sync badge */}
          <div className={clsx(
            'flex items-center gap-2 px-3 py-2 rounded-lg mb-3 text-xs',
            isPuterUser
              ? 'bg-emerald-neon/10 border border-emerald-neon/20 text-emerald-neon'
              : 'bg-white/5 border border-white/5 text-slate-dim'
          )}>
            {isPuterUser
              ? <><Cloud size={12} /> Cloud synced via Puter</>
              : <><CloudOff size={12} /> Local storage only</>
            }
          </div>

          {/* User info */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-obsidian-900 font-semibold text-sm">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name || 'User'}</p>
              <p className="text-slate-dim text-xs truncate">{user?.email || ''}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="nav-link w-full text-coral-400 hover:text-coral-400 hover:bg-coral-400/5"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
