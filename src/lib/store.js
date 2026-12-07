import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null
export const isDemo = !supabase

const DATE_COLUMN = { sales: 'sold_at', costs: 'spent_at' }
const PAGE = 1000 // Supabase returns at most 1000 rows per request

const remote = {
  async list(table) {
    const rows = []
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order(DATE_COLUMN[table], { ascending: false })
        .order('id')
        .range(from, from + PAGE - 1)
      if (error) throw error
      rows.push(...data)
      if (data.length < PAGE) return rows
    }
  },
  async insert(table, row) {
    const { data, error } = await supabase.from(table).insert(row).select().single()
    if (error) throw error
    return data
  },
  async update(table, id, patch) {
    const { data, error } = await supabase.from(table).update(patch).eq('id', id).select().single()
    if (error) throw error
    return data
  },
  async remove(table, id) {
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) throw error
  },
}

// Demo mode: no Supabase keys, so keep sample data in this browser.
const memory = {}

function read(table) {
  if (memory[table]) return memory[table]
  try {
    const saved = localStorage.getItem(`ukay:${table}`)
    if (saved) return (memory[table] = JSON.parse(saved))
  } catch {
    // storage can be blocked; fall back to memory
  }
  return (memory[table] = sample(table))
}

function write(table, rows) {
  memory[table] = rows
  try {
    localStorage.setItem(`ukay:${table}`, JSON.stringify(rows))
  } catch {
    // storage can be blocked; memory still holds the rows
  }
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

const local = {
  async list(table) {
    const column = DATE_COLUMN[table]
    return [...read(table)].sort((a, b) => b[column].localeCompare(a[column]))
  },
  async insert(table, row) {
    const saved = { id: newId(), [DATE_COLUMN[table]]: new Date().toISOString(), ...row }
    write(table, [saved, ...read(table)])
    return saved
  },
  async update(table, id, patch) {
    write(table, read(table).map((r) => (r.id === id ? { ...r, ...patch } : r)))
    return read(table).find((r) => r.id === id)
  },
  async remove(table, id) {
    write(table, read(table).filter((r) => r.id !== id))
  },
}

function sample(table) {
  const ago = (days, minutes) => {
    const date = new Date(Date.now() - minutes * 60000)
    date.setDate(date.getDate() - days)
    return date.toISOString()
  }
  if (table === 'costs') {
    return [
      { id: 'c3', kind: 'expense', label: 'Plastic bags and hangers', amount: 250, spent_at: ago(3, 90) },
      { id: 'c2', kind: 'expense', label: 'Stall rent', amount: 800, spent_at: ago(6, 240) },
      { id: 'c1', kind: 'bale', label: 'Bale: ladies blouse', amount: 6500, spent_at: ago(6, 300) },
    ]
  }
  const items = [
    ['Tops', 50, 3, 'cash'], ['Pants', 150, 1, 'gcash'], ['Dress', 120, 1, 'cash'],
    ['Jacket', 250, 1, 'cash'], ['Shorts', 80, 2, 'cash'], ['Bag', 180, 1, 'gcash'],
    ['Tops', 35, 4, 'cash'], ['Kids', 25, 5, 'cash'], ['Shoes', 300, 1, 'gcash'],
  ]
  const perDay = [4, 7, 3, 9, 5, 6, 8] // index = days ago
  const channels = ['Walk-in', 'Walk-in', 'Facebook', 'Walk-in', 'TikTok', 'Shopee', 'Walk-in']
  const details = {
    Pants: ['Jeans', ''], Dress: ['Casual', ''], Jacket: ['Hoodie', 'Adidas'], Shorts: ['Cargo', ''],
    Bag: ['Sling bag', 'Kappa'], Shoes: ['Sneakers', 'Vans'], Tops: ['T-shirt', 'Nike'],
  }
  return perDay.flatMap((count, day) =>
    Array.from({ length: count }, (_, i) => {
      const [category, price, qty, payment] = items[(i + day * 2) % items.length]
      const [item_type, brand] = details[category] ?? ['', '']
      return { id: `s${day}-${i}`, category, item_type, brand, price, qty, payment, channel: channels[(i + day) % channels.length], note: '', sold_at: ago(day, i * 4 + 1) }
    }),
  )
}

export const store = supabase ? remote : local
