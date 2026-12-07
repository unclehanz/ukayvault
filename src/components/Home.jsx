import { useState } from 'react'
import { dayKey, dayLabel, peso, summarize, totalCost } from '../lib/format'
import Channels from './Channels'

const PERIODS = [['today', 'Today'], ['week', '7 days'], ['month', 'Month'], ['all', 'All']]

function firstDay(period) {
  const date = new Date()
  if (period === 'week') date.setDate(date.getDate() - 6)
  if (period === 'month') date.setDate(1)
  return period === 'all' ? '' : dayKey(date)
}

function bestSellers(sales) {
  const groups = {}
  for (const s of sales) {
    const name = s.item_type ? `${s.category} · ${s.item_type}` : s.category
    ;(groups[name] ??= []).push(s)
  }
  return Object.entries(groups)
    .map(([name, rows]) => ({ name, ...summarize(rows) }))
    .sort((a, b) => b.pieces - a.pieces || b.total - a.total)
    .slice(0, 5)
}

export default function Home({ sales, costs }) {
  const [period, setPeriod] = useState('month')

  const start = firstDay(period)
  const sold = sales.filter((s) => dayKey(s.sold_at) >= start)
  const sum = summarize(sold)
  const spent = totalCost(costs.filter((c) => dayKey(c.spent_at) >= start))
  const net = Math.round((sum.total - spent) * 100) / 100

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const key = dayKey(date)
    return {
      key,
      name: date.toLocaleDateString('en-PH', { weekday: 'short' }),
      total: summarize(sales.filter((s) => dayKey(s.sold_at) === key)).total,
    }
  })
  const peak = Math.max(...week.map((d) => d.total), 1)
  const best = bestSellers(sold)

  return (
    <>
      <div className="segment periods" role="group" aria-label="Period">
        {PERIODS.map(([id, label]) => (
          <button key={id} aria-pressed={period === id} onClick={() => setPeriod(id)}>
            {label}
          </button>
        ))}
      </div>

      <section className="tag" aria-label="Profit or loss">
        <p>{net < 0 ? 'Loss' : 'Profit'}</p>
        <h1 className={net < 0 ? 'loss' : undefined}>{peso(net)}</h1>
        <dl>
          <div><dt>Sales</dt><dd>{peso(sum.total)}</dd></div>
          <div><dt>Expenses</dt><dd>{peso(spent)}</dd></div>
          <div><dt>Pieces sold</dt><dd>{sum.pieces}</dd></div>
        </dl>
      </section>
      <p className="label note">Sales minus expenses dated in this period.</p>

      <h2>Sales, last 7 days</h2>
      <section className="card">
        <div className="bars">
          {week.map((d) => (
            <div key={d.key} title={`${dayLabel(d.key)}: ${peso(d.total)}`}>
              <small>{d.total >= 1000 ? `${(d.total / 1000).toFixed(1)}k` : d.total}</small>
              <i style={{ height: `${(d.total / peak) * 90}px` }} />
              <small>{d.name}</small>
            </div>
          ))}
        </div>
      </section>

      <Channels title="Sales by source" sales={sold} />

      <h2>Best sellers</h2>
      {best.length === 0 && <p className="empty">No sales in this period.</p>}
      <ul className="list">
        {best.map((b) => (
          <li key={b.name} className="item">
            <span>
              <strong>{b.name}</strong>
              <small>{b.pieces} pcs</small>
            </span>
            <b>{peso(b.total)}</b>
          </li>
        ))}
      </ul>
    </>
  )
}
