const pesoFormat = new Intl.NumberFormat('en-PH', { maximumFractionDigits: 2 })

export const peso = (n) => `${n < 0 ? '−' : ''}₱${pesoFormat.format(Math.abs(n))}`

export const CATEGORIES = ['Tops', 'Pants', 'Shorts', 'Dress', 'Jacket', 'Shoes', 'Bag', 'Kids', 'Others']
export const CHANNELS = ['Walk-in', 'Facebook', 'TikTok', 'Shopee']
export const BRANDS = ['Vans', 'Kappa', 'Nike', 'Jordan', 'Adidas']
export const TYPES = {
  Tops: ['T-shirt', 'Polo', 'Blouse', 'Longsleeve', 'Sando'],
  Pants: ['Jeans', 'Cargo', 'Slacks', 'Jogger', 'Leggings'],
  Shorts: ['Denim', 'Cargo', 'Basketball', 'Sweat'],
  Dress: ['Casual', 'Formal', 'Maxi', 'Mini'],
  Jacket: ['Hoodie', 'Sweatshirt', 'Windbreaker', 'Denim', 'Bomber'],
  Shoes: ['Sneakers', 'Sandals', 'Slides', 'Boots', 'Heels'],
  Bag: ['Backpack', 'Shoulder bag', 'Sling bag', 'Tote'],
  Kids: ['Top', 'Bottom', 'Dress', 'Set'],
  Others: ['Cap', 'Belt', 'Socks'],
}

export const withSaved = (defaults, saved) => [...new Set([...defaults, ...saved.filter(Boolean)])]

// Local calendar day, so a 7am sale is not filed under yesterday (UTC).
export function dayKey(value) {
  const d = new Date(value)
  const two = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

export const timeLabel = (value) =>
  new Date(value).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })

export const dayLabel = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric' })

export function summarize(sales) {
  const out = { total: 0, pieces: 0, cash: 0, gcash: 0 }
  const channels = Object.fromEntries(CHANNELS.map((c) => [c, 0]))
  for (const s of sales) {
    // add in centavos to avoid floating point drift
    const cents = Math.round(Number(s.price) * 100) * s.qty
    out.total += cents
    out[s.payment] += cents
    out.pieces += s.qty
    channels[s.channel ?? 'Walk-in'] += cents
  }
  for (const c of CHANNELS) channels[c] /= 100
  return { channels, total: out.total / 100, pieces: out.pieces, cash: out.cash / 100, gcash: out.gcash / 100 }
}

export const totalCost = (costs) => costs.reduce((n, c) => n + Math.round(Number(c.amount) * 100), 0) / 100
