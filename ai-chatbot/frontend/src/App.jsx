import { useState } from 'react'
import './App.css'
import ChatBox from './ChatBox'

// ── SVG Icons ──────────────────────────────────────────────────────────────
const IconBolt = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" stroke="none"/>
  </svg>
)
const IconChat = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
)
const IconHistory = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="12 8 12 12 14 14"/>
    <path d="M3.05 11a9 9 0 1 0 .5-4.5"/>
    <polyline points="3 3 3 8 8 8"/>
  </svg>
)
const IconTools = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
)
const IconSettings = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
)
const IconLogout = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)
const IconShield = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" stroke="none"/>
  </svg>
)

// ── JWT helpers (client-side, symmetric HS256 simulation via HMAC-SHA256) ──
// NOTE: In production, JWT signing must happen on the server.
// This client-side implementation signs tokens with a secret stored in memory
// and validates them on every page load — providing tamper-detection.
const JWT_SECRET = 'groqchat-jwt-secret-2025' // In prod: env var on backend

function base64urlEncode(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function base64urlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/')
  while (str.length % 4) str += '='
  return atob(str)
}

async function hmacSign(data, secret) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return base64urlEncode(String.fromCharCode(...new Uint8Array(sig)))
}

async function createJWT(payload) {
  const header = base64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body   = base64urlEncode(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + 86400000 }))
  const sig    = await hmacSign(`${header}.${body}`, JWT_SECRET)
  return `${header}.${body}.${sig}`
}

async function verifyJWT(token) {
  if (!token) return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const expectedSig = await hmacSign(`${parts[0]}.${parts[1]}`, JWT_SECRET)
    if (expectedSig !== parts[2]) return null // tampered!
    const payload = JSON.parse(base64urlDecode(parts[1]))
    if (payload.exp < Date.now()) return null // expired
    return payload
  } catch { return null }
}

// ── Auth hook ──────────────────────────────────────────────────────────────
function useAuth() {
  const [user, setUser] = useState(null)
  const [checked, setChecked] = useState(false)

  // Verify JWT on mount
  useState(() => {
    (async () => {
      const token = localStorage.getItem('groqchat_jwt')
      if (token) {
        const payload = await verifyJWT(token)
        if (payload) setUser({ name: payload.name, email: payload.email })
      }
      setChecked(true)
    })()
  })

  const login = async (userData) => {
    const token = await createJWT(userData)
    localStorage.setItem('groqchat_jwt', token)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('groqchat_jwt')
    setUser(null)
  }

  return { user, login, logout, checked }
}

// ── Password hashing (SHA-256) ─────────────────────────────────────────────
async function hashPassword(password) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('')
}

// ── Auth Screen ────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [tab, setTab]           = useState('login')
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const getUsers = () => { try { return JSON.parse(localStorage.getItem('groqchat_users') || '{}') } catch { return {} } }
  const saveUsers = (u) => localStorage.setItem('groqchat_users', JSON.stringify(u))

  const handleSubmit = async () => {
    setError('')
    if (!email || !password) return setError('Please fill all fields.')
    setLoading(true)
    const users = getUsers()
    const hashed = await hashPassword(password)

    try {
      if (tab === 'signup') {
        if (!name) return setError('Please enter your name.')
        if (password.length < 6) return setError('Password must be at least 6 characters.')
        if (users[email]) return setError('Account already exists. Please login.')
        users[email] = { name, email, password: hashed }
        saveUsers(users)
        await onLogin({ name, email })
      } else {
        const u = users[email]
        if (!u || u.password !== hashed) return setError('Invalid email or password.')
        await onLogin({ name: u.name, email })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon"><IconBolt size={16} /></div>
          <span>GroqChat</span>
        </div>
        <h1 className="auth-title">{tab === 'login' ? 'Welcome back' : 'Create account'}</h1>
        <p className="auth-sub">{tab === 'login' ? 'Sign in to your account' : 'Join and start chatting'}</p>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError('') }}>Login</button>
          <button className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => { setTab('signup'); setError('') }}>Sign Up</button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {tab === 'signup' && (
          <div className="auth-field">
            <label>Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" />
          </div>
        )}
        <div className="auth-field">
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com" onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>
        <div className="auth-field">
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>

        <div className="jwt-badge">
          <IconShield size={11} />
          JWT-secured · SHA-256 hashed passwords
        </div>

        <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Authenticating...' : tab === 'login' ? 'Sign In' : 'Create Account'}
          {!loading && (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginLeft:8}}>
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const { user, login, logout, checked } = useAuth()

  if (!checked) return null 

  if (!user) return <AuthScreen onLogin={login} />

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo"><IconBolt size={18} /></div>
        <div className="sidebar-icon active" title="Chat"><IconChat size={18} /></div>
        <div className="sidebar-icon" title="History"><IconHistory size={18} /></div>
        <div className="sidebar-icon" title="Tools"><IconTools size={18} /></div>
        <div className="sidebar-icon" title="Settings"><IconSettings size={18} /></div>
        <div className="sidebar-spacer" />
        <div className="sidebar-avatar" title={user.name}>
          {user.name?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="sidebar-logout" title="Logout" onClick={logout}><IconLogout size={17} /></div>
      </aside>

      <div className="chat-panel">
        <header className="chat-header">
          <div className="chat-header-brand">
            <div className="chat-header-logo"><IconBolt size={14} /></div>
            <div className="chat-header-info">
              <h2>GroqChat</h2>
              <p>Online — LLaMA 3.3 70B</p>
            </div>
          </div>
          <span className="chat-header-badge">Hi, {user.name?.split(' ')[0]}</span>
        </header>

        <ChatBox user={user} />
      </div>
    </div>
  )
}