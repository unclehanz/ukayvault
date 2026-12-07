import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { isDemo, supabase } from '../lib/store'

export default function Auth({ onDemo }) {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const signingUp = mode === 'signup'

  async function submit(event) {
    event.preventDefault()
    if (isDemo) {
      setMessage('Supabase is not connected yet. Use the demo button below.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const credentials = { email: email.trim(), password }
      const { data, error } = signingUp
        ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin + import.meta.env.BASE_URL } })
        : await supabase.auth.signInWithPassword(credentials)
      if (error) setMessage(error.message)
      else if (signingUp && !data.session) setMessage('Check your email to confirm the account, then sign in.')
    } catch {
      setMessage('Could not reach the server. Check your connection and try again.')
    }
    setBusy(false)
  }

  return (
    <main className="auth">
      <img src={`${import.meta.env.BASE_URL}logo-512.png`} alt="Ukay Vault" width="200" height="200" />
      <h1>{signingUp ? 'Create your account' : 'Welcome back'}</h1>
      <form onSubmit={submit}>
        <label>
          <Mail aria-hidden="true" size={20} />
          <input name="email" type="email" autoComplete="email" aria-label="Email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <Lock aria-hidden="true" size={20} />
          <input name="password" type={show ? 'text' : 'password'} autoComplete={signingUp ? 'new-password' : 'current-password'} aria-label="Password" placeholder="Password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
          </button>
        </label>
        {message && <p role="alert">{message}</p>}
        <button className="enter" disabled={busy}>
          {busy ? 'Please wait…' : signingUp ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <button className="switch" onClick={() => { setMode(signingUp ? 'signin' : 'signup'); setMessage('') }}>
        {signingUp ? 'I already have an account' : 'Create an account'}
      </button>
      {isDemo && (
        <button className="switch" onClick={onDemo}>
          Continue with demo data
        </button>
      )}
    </main>
  )
}
