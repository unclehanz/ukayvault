import { House, ShoppingBag, Wallet } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Auth from './components/Auth'
import Expense from './components/Expense'
import Home from './components/Home'
import SaleForm from './components/SaleForm'
import Sales from './components/Sales'
import { peso } from './lib/format'
import { isDemo, store, supabase } from './lib/store'

const TABS = [
  ['home', 'Home', House],
  ['sales', 'Sales', ShoppingBag],
  ['expense', 'Expense', Wallet],
]

export default function App() {
  const [session, setSession] = useState(isDemo ? null : undefined)

  useEffect(() => {
    if (isDemo) return
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p className="empty">Loading…</p>
  if (!session) return <Auth onDemo={() => setSession({ user: { id: 'demo' } })} />
  // key: a different account starts with fresh state
  return <Tracker key={session.user.id} />
}

function Tracker() {
  const [tab, setTab] = useState('home')
  const [sales, setSales] = useState([])
  const [costs, setCosts] = useState([])
  const [status, setStatus] = useState('loading')
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(null) // { table, row }

  const load = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([store.list('sales'), store.list('costs')])
      setSales(s)
      setCosts(c)
      setStatus('ready')
    } catch {
      setStatus((current) => (current === 'ready' ? current : 'error'))
    }
  }, [])

  useEffect(() => {
    load()
    // refresh when the phone comes back to the app (also rolls over to a new day)
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [load])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])

  const setters = { sales: setSales, costs: setCosts }

  // returns true on success so forms keep their input when saving fails
  async function run(action) {
    try {
      await action()
      return true
    } catch (error) {
      setToast({ text: `Not saved. Check your connection. (${error.message})` })
      return false
    }
  }

  const add = (table, row) =>
    run(async () => {
      const saved = await store.insert(table, row)
      setters[table]((rows) => [saved, ...rows])
      const amount = table === 'sales' ? saved.price * saved.qty : saved.amount
      setToast({ text: `Added ${peso(Number(amount))}`, undo: () => remove(table, saved.id) })
    })

  const update = (table, id, patch) =>
    run(async () => {
      const saved = await store.update(table, id, patch)
      setters[table]((rows) => rows.map((r) => (r.id === id ? saved : r)))
      setEditing(null)
    })

  const remove = (table, id) =>
    run(async () => {
      await store.remove(table, id)
      setters[table]((rows) => rows.filter((r) => r.id !== id))
      setEditing(null)
      setToast({ text: 'Deleted' })
    })

  const editSale = (row) => setEditing({ table: 'sales', row })

  function openTab(id) {
    setTab(id)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <header className="top">
        <strong className="brand">
          <img src={`${import.meta.env.BASE_URL}logo-192.png`} alt="" width="40" height="40" />
          Ukay Vault
        </strong>
        {isDemo ? <span className="pill">Demo data</span> : <button onClick={() => supabase.auth.signOut()}>Sign out</button>}
      </header>

      <main>
        {status === 'loading' && <p className="empty">Loading your sales…</p>}
        {status === 'error' && (
          <div className="empty">
            <p>Could not load your sales. Check your connection.</p>
            <button className="secondary" onClick={load}>Try again</button>
          </div>
        )}
        {status === 'ready' && (
          <>
            {tab === 'home' && <Home sales={sales} costs={costs} />}
            {/* kept mounted so a half-typed sale survives switching tabs */}
            <div hidden={tab !== 'sales'}>
              <Sales sales={sales} onAdd={(row) => add('sales', row)} onSelect={editSale} />
            </div>
            {tab === 'expense' && (
              <Expense costs={costs} onAdd={(row) => add('costs', row)} onSelect={(row) => setEditing({ table: 'costs', row })} />
            )}
          </>
        )}
      </main>

      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && <button onClick={toast.undo}>Undo</button>}
        </div>
      )}

      <nav>
        {TABS.map(([id, label, Icon]) => (
          <button key={id} className={id === 'sales' ? 'main' : undefined} aria-current={tab === id ? 'page' : undefined} onClick={() => openTab(id)}>
            <span className="icon">
              <Icon aria-hidden="true" size={id === 'sales' ? 30 : 24} strokeWidth={2.5} />
            </span>
            {label}
          </button>
        ))}
      </nav>

      {editing && (
        <EditSheet
          key={editing.row.id}
          editing={editing}
          sales={sales}
          onClose={() => setEditing(null)}
          onSave={(patch) => update(editing.table, editing.row.id, patch)}
          onDelete={() => remove(editing.table, editing.row.id)}
        />
      )}
    </>
  )
}

function EditSheet({ editing, sales, onClose, onSave, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const { table, row } = editing

  return (
    <div className="backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Edit entry">
        <div className="sheet-head">
          <h2>{table === 'sales' ? 'Edit sale' : row.label}</h2>
          <button onClick={onClose}>Close</button>
        </div>
        {table === 'sales' ? (
          <SaleForm initial={row} sales={sales} submitLabel="Save" onSubmit={onSave} />
        ) : (
          <p className="label">{peso(Number(row.amount))}</p>
        )}
        <button className="danger" onClick={() => (confirming ? onDelete() : setConfirming(true))}>
          {confirming ? 'Tap again to delete' : 'Delete'}
        </button>
      </div>
    </div>
  )
}
