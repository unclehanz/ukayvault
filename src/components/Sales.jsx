import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { dayKey, dayLabel, peso, summarize } from '../lib/format'
import Receipt from './Receipt'
import SaleForm from './SaleForm'

export default function Sales({ sales, onAdd, onSelect }) {
  const [open, setOpen] = useState(null)

  const byDay = {}
  for (const s of sales) (byDay[dayKey(s.sold_at)] ??= []).push(s)
  const todayKey = dayKey(new Date())
  const days = Object.keys(byDay).sort().reverse()
  const sum = summarize(byDay[todayKey] ?? [])

  return (
    <>
      <section className="tag" aria-label="Today's sales">
        <p>Benta today</p>
        <h1>{peso(sum.total)}</h1>
        <dl>
          <div><dt>Pieces</dt><dd>{sum.pieces}</dd></div>
          <div><dt>Cash</dt><dd>{peso(sum.cash)}</dd></div>
          <div><dt>GCash</dt><dd>{peso(sum.gcash)}</dd></div>
        </dl>
      </section>

      <SaleForm sales={sales} submitLabel="Add sale" onSubmit={onAdd} />

      <h2>Daily totals</h2>
      {days.length === 0 && <p className="empty">No sales yet. Pick an item, enter the price, then tap Add sale.</p>}
      {days.map((key) => {
        const day = summarize(byDay[key])
        return (
          <button key={key} className="item day" aria-haspopup="dialog" onClick={() => setOpen(key)}>
            <span>
              <strong>{key === todayKey ? 'Today' : dayLabel(key)}</strong>
              <small>{day.pieces} pcs · View receipt</small>
            </span>
            <b>{peso(day.total)}</b>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        )
      })}

      {byDay[open] && <Receipt day={open} sales={byDay[open]} onSelect={onSelect} onClose={() => setOpen(null)} />}
    </>
  )
}
