import { CURRENCIES } from '../../constants/currencies'

export default function CurrencySelector({ value, onChange, label, className }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className || ''}`}>
      {label && (
        <label className="text-xs font-medium text-slate-light uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-base appearance-none cursor-pointer"
      >
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code} — {c.name}
          </option>
        ))}
      </select>
    </div>
  )
}
