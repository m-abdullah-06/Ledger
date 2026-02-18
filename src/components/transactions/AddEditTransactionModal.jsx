import { useState, useEffect } from 'react'
import Modal from '../ui/Modal'
import { Input, Select, Textarea } from '../ui/Input'
import CurrencySelector from '../ui/CurrencySelector'
import { useTransactions, useCurrency } from '../../hooks/useStore'
import { generateId } from '../../utils/uuid'
import { convertCurrency } from '../../utils/currency'
import { getTodayStr } from '../../utils/dateUtils'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories'
import { PAYMENT_METHODS } from '../../constants/paymentMethods'
import clsx from 'clsx'

const INITIAL_FORM = {
  type: 'expense',
  amount: '',
  currency: 'USD',
  category: 'Food',
  paymentMethod: 'Cash',
  date: getTodayStr(),
  notes: '',
}

export default function AddEditTransactionModal({ onClose, transaction }) {
  const { addTransaction, updateTransaction } = useTransactions()
  const { exchangeRates, defaultCurrency } = useCurrency()
  const isEdit = !!transaction

  const [form, setForm] = useState(() =>
    isEdit
      ? { ...transaction, amount: String(transaction.amount) }
      : { ...INITIAL_FORM, currency: defaultCurrency }
  )
  const [errors, setErrors] = useState({})

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const set = (field, value) => {
    setForm((f) => {
      const updated = { ...f, [field]: value }
      // Reset category when type changes
      if (field === 'type') {
        updated.category = value === 'income' ? 'Salary' : 'Food'
      }
      return updated
    })
    setErrors((e) => ({ ...e, [field]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (!form.amount || isNaN(parseFloat(form.amount)) || parseFloat(form.amount) <= 0) {
      errs.amount = 'Enter a valid amount'
    }
    if (!form.date) errs.date = 'Date is required'
    return errs
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    const amount = parseFloat(form.amount)
    const convertedAmount = convertCurrency(amount, form.currency, defaultCurrency, exchangeRates)

    const data = {
      id: isEdit ? transaction.id : generateId(),
      type: form.type,
      amount,
      currency: form.currency,
      convertedAmount: parseFloat(convertedAmount.toFixed(2)),
      category: form.category,
      paymentMethod: form.paymentMethod,
      date: form.date,
      notes: form.notes,
    }

    if (isEdit) {
      updateTransaction(transaction.id, data)
    } else {
      addTransaction(data)
    }

    onClose()
  }

  return (
    <Modal
      title={isEdit ? 'Edit Transaction' : 'Add Transaction'}
      onClose={onClose}
      size="md"
    >
      {/* Type Toggle */}
      <div className="flex gap-2 p-1 bg-obsidian-900 rounded-xl mb-5">
        {['expense', 'income'].map((t) => (
          <button
            key={t}
            onClick={() => set('type', t)}
            className={clsx(
              'flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all duration-200',
              form.type === t
                ? t === 'expense'
                  ? 'bg-coral-500/20 text-coral-400 border border-coral-500/30'
                  : 'bg-emerald-neon/10 text-emerald-neon border border-emerald-neon/20'
                : 'text-slate-dim hover:text-white'
            )}
          >
            {t === 'expense' ? '💸 Expense' : '💰 Income'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {/* Amount + Currency row */}
        <div className="flex gap-3">
          <Input
            label="Amount"
            type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            error={errors.amount}
            className="flex-1"
            min="0"
            step="0.01"
          />
          <CurrencySelector
            label="Currency"
            value={form.currency}
            onChange={(v) => set('currency', v)}
            className="w-48"
          />
        </div>

        {/* Category */}
        <Select
          label="Category"
          value={form.category}
          onChange={(e) => set('category', e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.icon} {c.label}
            </option>
          ))}
        </Select>

        {/* Payment Method + Date row */}
        <div className="flex gap-3">
          <Select
            label="Payment Method"
            value={form.paymentMethod}
            onChange={(e) => set('paymentMethod', e.target.value)}
            className="flex-1"
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.icon} {m.label}
              </option>
            ))}
          </Select>
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            error={errors.date}
            className="flex-1"
          />
        </div>

        {/* Notes */}
        <Textarea
          label="Notes (optional)"
          placeholder="Add a note…"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
        />

        {/* Conversion preview */}
        {form.currency !== defaultCurrency && form.amount && !isNaN(parseFloat(form.amount)) && (
          <div className="bg-gold-500/5 border border-gold-500/20 rounded-xl px-4 py-3">
            <p className="text-gold-400 text-sm">
              ≈ {convertCurrency(parseFloat(form.amount), form.currency, defaultCurrency, exchangeRates).toFixed(2)}{' '}
              {defaultCurrency} (after conversion)
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button onClick={handleSubmit} className="btn-primary flex-1">
            {isEdit ? 'Update Transaction' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
