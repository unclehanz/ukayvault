import { useState } from 'react'

const ADD = '__add__'

// Dropdown with an "Add item +" choice that turns into a text box.
export default function PickOrAdd({ label, name, empty, options, value, onChange }) {
  const [adding, setAdding] = useState(false)
  // a value cleared by the form (after a sale) goes back to the dropdown
  const [previous, setPrevious] = useState(value)
  if (value !== previous) {
    setPrevious(value)
    if (!value && previous) setAdding(false)
  }

  function pick(next) {
    if (next === ADD) {
      setAdding(true)
      onChange('')
    } else onChange(next)
  }

  if (adding) {
    return (
      <div className="adding">
        <label>
          New {label.toLowerCase()}
          <input
            name={name}
            className="field"
            autoFocus
            maxLength={40}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              // the keyboard's Enter key should not save the sale yet
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.blur()
              }
            }}
          />
        </label>
        <button type="button" className="secondary" onClick={() => { setAdding(false); onChange('') }}>
          Cancel
        </button>
      </div>
    )
  }

  return (
    <label>
      {label}
      <select name={name} className="field" value={value} onChange={(e) => pick(e.target.value)}>
        <option value="">{empty}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
        {value && !options.includes(value) && <option>{value}</option>}
        <option value={ADD}>Add item +</option>
      </select>
    </label>
  )
}
