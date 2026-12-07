import { useState } from 'react'
import { BRANDS, CATEGORIES, CHANNELS, TYPES, peso, withSaved } from '../lib/format'
import PickOrAdd from './PickOrAdd'

export default function SaleForm({ initial, sales, submitLabel, onSubmit }) {
  const [category, setCategory] = useState(initial?.category ?? 'Tops')
  const [itemType, setItemType] = useState(initial?.item_type ?? '')
  const [brand, setBrand] = useState(initial?.brand ?? '')
  const [price, setPrice] = useState(initial ? String(Number(initial.price)) : '')
  const [qty, setQty] = useState(initial?.qty ?? 1)
  const [payment, setPayment] = useState(initial?.payment ?? 'cash')
  const [channel, setChannel] = useState(initial?.channel ?? 'Walk-in')
  const [note, setNote] = useState(initial?.note ?? '')
  const [busy, setBusy] = useState(false)

  // choices you added before come back from your saved sales
  const types = withSaved(TYPES[category], sales.filter((s) => s.category === category).map((s) => s.item_type))
  const brands = withSaved(BRANDS, sales.map((s) => s.brand))

  const amount = Math.round(Number(price) * 100) / 100
  const valid = amount > 0

  // reuse the existing spelling, so "nike" does not become a second "Nike"
  const tidy = (text, options) => {
    const clean = text.trim()
    return options.find((o) => o.toLowerCase() === clean.toLowerCase()) ?? clean
  }

  async function submit(event) {
    event.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    const saved = await onSubmit({
      category,
      item_type: tidy(itemType, types),
      brand: tidy(brand, brands),
      price: amount,
      qty,
      payment,
      channel,
      note: note.trim(),
    })
    setBusy(false)
    if (saved && !initial) {
      setItemType('')
      setBrand('')
      setPrice('')
      setQty(1)
      setPayment('cash')
      setNote('')
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="pair">
        <label>
          Item
          <select
            name="category"
            className="field"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setItemType('')
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <PickOrAdd key={category} label="Type" name="item_type" empty="No type" options={types} value={itemType} onChange={setItemType} />
        <PickOrAdd label="Brand" name="brand" empty="No brand" options={brands} value={brand} onChange={setBrand} />
        <label>
          Sold via
          <select name="channel" className="field" value={channel} onChange={(e) => setChannel(e.target.value)}>
            {CHANNELS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="price">
        <span aria-hidden="true">₱</span>
        <input
          aria-label="Price per piece"
          name="price"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="Price per piece"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </label>

      <div className="row">
        <div className="stepper" role="group" aria-label="Quantity">
          <button type="button" aria-label="One less" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <output>{qty}</output>
          <button type="button" aria-label="One more" onClick={() => setQty((q) => q + 1)}>+</button>
        </div>
        <div className="segment" role="group" aria-label="Payment">
          {[['cash', 'Cash'], ['gcash', 'GCash']].map(([value, label]) => (
            <button type="button" key={value} aria-pressed={payment === value} onClick={() => setPayment(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <input name="note" className="field" aria-label="Note" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />

      <button className="primary" disabled={!valid || busy}>
        {busy ? 'Saving…' : valid ? `${submitLabel} ${peso(amount * qty)}` : 'Enter a price'}
      </button>
    </form>
  )
}
