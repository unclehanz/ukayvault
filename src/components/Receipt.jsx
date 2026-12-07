import { X } from 'lucide-react'
import { dayLabel, peso, summarize, timeLabel } from '../lib/format'

export default function Receipt({ day, sales, onSelect, onClose }) {
  const sum = summarize(sales)

  return (
    <div className="backdrop center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="receipt" role="dialog" aria-modal="true" aria-label={`Receipt for ${dayLabel(day)}`}>
        <button className="close" aria-label="Close receipt" onClick={onClose}>
          <X aria-hidden="true" size={22} strokeWidth={2.5} />
        </button>
        <div className="paper">
          <header>
            <img className="logo" src={`${import.meta.env.BASE_URL}logo-192.png`} alt="" width="72" height="72" />
            <strong>Ukay Vault</strong>
            <small>{dayLabel(day)}</small>
          </header>

          <ul>
            {/* oldest first, like a printed receipt */}
            {[...sales].reverse().map((s) => (
              <li key={s.id}>
                <button onClick={() => onSelect(s)}>
                  <span>
                    <strong>
                      {s.qty} × {s.category}
                      {s.item_type && ` · ${s.item_type}`}
                    </strong>
                    <small>
                      {timeLabel(s.sold_at)} · {s.brand && `${s.brand} · `}
                      {s.channel ?? 'Walk-in'} · {s.payment === 'gcash' ? 'GCash' : 'Cash'}
                      {s.note && ` · ${s.note}`}
                    </small>
                  </span>
                  <b>{peso(Number(s.price) * s.qty)}</b>
                </button>
              </li>
            ))}
          </ul>

          <dl>
            <div><dt>Pieces</dt><dd>{sum.pieces}</dd></div>
            <div><dt>Cash</dt><dd>{peso(sum.cash)}</dd></div>
            <div><dt>GCash</dt><dd>{peso(sum.gcash)}</dd></div>
            <div className="total"><dt>Total</dt><dd>{peso(sum.total)}</dd></div>
          </dl>
          <p>Tap an item to edit or delete it.</p>
        </div>
      </div>
    </div>
  )
}
