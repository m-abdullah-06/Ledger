import clsx from 'clsx'

export function Input({ label, error, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-slate-light uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        className={clsx('input-base', error && 'border-coral-500/50 focus:border-coral-500', className)}
        {...props}
      />
      {error && <p className="text-xs text-coral-400">{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-slate-light uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        className={clsx(
          'input-base appearance-none cursor-pointer',
          'bg-obsidian-600',
          error && 'border-coral-500/50',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-coral-400">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-slate-light uppercase tracking-wider">
          {label}
        </label>
      )}
      <textarea
        className={clsx('input-base resize-none', error && 'border-coral-500/50', className)}
        rows={3}
        {...props}
      />
      {error && <p className="text-xs text-coral-400">{error}</p>}
    </div>
  )
}
