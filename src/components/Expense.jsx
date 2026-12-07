import { useState } from 'react'
import { dayKey, dayLabel, peso, totalCost } from '../lib/format'

export default function Expense({ costs, onAdd, onSelect }) {
  const [kind, setKind] = useState('bale')
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)

  const month = dayKey(new Date()).slice(0, 7)
  const thisMonth = totalCost(costs.filter((c) => dayKey(c.spent_at).startsWith(month)))
  const value = Math.round(Number(amount) * 100) / 100

  async function submit(event) {
    event.preventDefault()
    if (!(value > 0) || busy) return
    setBusy(true)
    const saved = await onAdd({ kind, amount: value, label: label.trim() || (kind === 'bale' ? 'Clothing order' : 'Other expense') })
    setBusy(false)
    if (saved) {
      setLabel('')
      setAmount('')
    }
  }

  return (
    <>
      <section className="card">
        <p className="label">Spent this month</p>
        <h1>{peso(thisMonth)}</h1>
        <p className="label">All time {peso(totalCost(costs))}</p>
      </section>

      <form className="form" onSubmit={submit}>
        <div className="segment" role="group" aria-label="Type of expense">
          <button type="button" aria-pressed={kind === 'bale'} onClick={() => setKind('bale')}>Clothing order</button>
          <button type="button" aria-pressed={kind === 'expense'} onClick={() => setKind('expense')}>Other</button>
        </div>
        <input name="label" className="field" aria-label="Description" placeholder={kind === 'bale' ? 'What did you order? e.g. jacket bale' : 'e.g. stall rent, plastic, shipping'} value={label} onChange={(e) => setLabel(e.target.value)} />
        <label className="price">
          <span aria-hidden="true">₱</span>
          <input name="amount" aria-label="Amount" type="number" inputMode="decimal" min="0" step="0.01" placeholder="Amount paid" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <button className="primary" disabled={!(value > 0) || busy}>{busy ? 'Saving…' : 'Add expense'}</button>
      </form>

      <h2>Orders and expenses</h2>
      {costs.length === 0 && <p className="empty">Add your first clothing order to see profit or loss on Home.</p>}
      <ul className="list">
        {costs.map((c) => (
          <li key={c.id}>
            <button className="item" onClick={() => onSelect(c)}>
              <span>
                <strong>{c.label}</strong>
                <small>{dayLabel(dayKey(c.spent_at))} · {c.kind === 'bale' ? 'Clothing order' : 'Other'}</small>
              </span>
              <b>{peso(Number(c.amount))}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
