import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import clsx from 'clsx'

const VARIANTS = {
  success: { icon: CheckCircle, classes: 'bg-emerald-neon/10 border-emerald-neon/20 text-emerald-neon' },
  error: { icon: AlertCircle, classes: 'bg-coral-400/10 border-coral-400/20 text-coral-400' },
  info: { icon: Info, classes: 'bg-gold-500/10 border-gold-500/20 text-gold-400' },
}

export default function Alert({ variant = 'info', message, onDismiss }) {
  const { icon: Icon, classes } = VARIANTS[variant] || VARIANTS.info

  return (
    <div className={clsx('flex items-center gap-3 px-4 py-3 rounded-xl border animate-slide-up', classes)}>
      <Icon size={16} />
      <p className="text-sm flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="opacity-60 hover:opacity-100 transition-opacity">
          <X size={14} />
        </button>
      )}
    </div>
  )
}
