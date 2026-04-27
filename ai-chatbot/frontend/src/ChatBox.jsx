import { useState, useEffect, useRef } from 'react'

const API = 'http://localhost:8000'

// ── SVG Icons ──────────────────────────────────────────────────────────────
const IconSun = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
)
const IconCalc = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2"/>
    <line x1="8" y1="6" x2="16" y2="6"/>
    <line x1="8" y1="10" x2="10" y2="10"/><line x1="12" y1="10" x2="14" y2="10"/><line x1="16" y1="10" x2="16" y2="10"/>
    <line x1="8" y1="14" x2="10" y2="14"/><line x1="12" y1="14" x2="14" y2="14"/><line x1="16" y1="14" x2="16" y2="14"/>
    <line x1="8" y1="18" x2="10" y2="18"/><line x1="12" y1="18" x2="14" y2="18"/><line x1="16" y1="18" x2="16" y2="18"/>
  </svg>
)
const IconCurrency = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"/>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
)
const IconClock = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
)
const IconNews = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/>
    <path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>
  </svg>
)
const IconBook = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
  </svg>
)
const IconAttach = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
)
const IconMic = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/>
    <line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
)
const IconTrash = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
)
const IconSend = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2" fill="currentColor" stroke="none"/>
  </svg>
)
const IconBolt = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
)
const IconSparkle = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3C12 3 13 8 16 11C19 14 24 12 24 12C24 12 19 14 16 17C13 20 12 24 12 24C12 24 11 20 8 17C5 14 0 12 0 12C0 12 5 14 8 11C11 8 12 3 12 3Z"/>
  </svg>
)
const IconWifiOff = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="1" y1="1" x2="23" y2="23"/>
    <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
    <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
    <path d="M10.71 5.05A16 16 0 0 1 22.56 9"/>
    <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
    <line x1="12" y1="20" x2="12.01" y2="20"/>
  </svg>
)

// ── Tool definitions ───────────────────────────────────────────────────────
const TOOLS = [
  { key: 'weather',    Icon: IconSun,      name: 'Live Weather',  hint: 'weather in Mumbai',      label: 'Live Weather' },
  { key: 'calculator', Icon: IconCalc,     name: 'Calculator',    hint: 'calculate 25 * 4 + 100', label: 'Calculator'   },
  { key: 'currency',   Icon: IconCurrency, name: 'Currency',      hint: 'convert 100 USD to INR', label: 'Currency'     },
  { key: 'datetime',   Icon: IconClock,    name: 'Date & Time',   hint: 'what is today date',     label: 'Date & Time'  },
  { key: 'news',       Icon: IconNews,     name: 'Live News',     hint: 'latest news about AI',   label: 'Live News'    },
  { key: 'wikipedia',  Icon: IconBook,     name: 'Wikipedia',     hint: 'what is black holes',    label: 'Wikipedia'    },
]

const TOOL_MAP = Object.fromEntries(TOOLS.map(t => [t.key, t]))

// ── Offline mock responses ─────────────────────────────────────────────────
function getMockReply(msg) {
  const m = msg.toLowerCase()

  // Basic calculator — works offline
  const mathMatch = msg.match(/[\d\s\+\-\*\/\.\(\)]+/)
  if ((m.includes('calculat') || m.includes('what is') || /^\d/.test(m.trim())) && mathMatch) {
    try {
      const expr = mathMatch[0].trim()
      if (expr.length > 1) {
        // eslint-disable-next-line no-new-func
        const result = new Function(`"use strict"; return (${expr})`)()
        if (typeof result === 'number' && isFinite(result)) {
          return { reply: `🧮 **${expr} = ${result}**`, tool: 'calculator' }
        }
      }
    } catch { /* fall through */ }
  }

  // Date/time — works offline
  if (m.includes('date') || m.includes('time') || m.includes('today') || m.includes('day')) {
    const now = new Date()
    return {
      reply: `🕐 Current Date & Time\n\nDate: ${now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\nTime: ${now.toLocaleTimeString('en-IN')}\nTimezone: IST (India Standard Time)`,
      tool: 'datetime'
    }
  }

  if (m.includes('hello') || m.includes('hi') || m.includes('hey'))
    return { reply: `Hello! The frontend is working perfectly.\n\nThe backend is offline. To unlock AI and all live tools, open a terminal and run:\n\n  cd backend\n  python main.py\n\nThen refresh this page.`, tool: 'chat' }

  if (m.includes('weather'))
    return { reply: `Live weather needs the backend running.\n\nStart it with:\n  cd backend\n  python main.py`, tool: 'weather' }

  if (m.includes('news'))
    return { reply: `Live news needs the backend running.\n\nStart it with:\n  cd backend\n  python main.py`, tool: 'news' }

  if (m.includes('currency') || m.includes('usd') || m.includes('inr') || m.includes('convert'))
    return { reply: `Currency conversion needs the backend running.\n\nStart it with:\n  cd backend\n  python main.py`, tool: 'currency' }

  return {
    reply: `Backend is offline — running in demo mode.\n\nWhat works offline:\n  - Date & Time\n  - Basic Calculator\n\nTo enable AI and all tools:\n  cd backend\n  python main.py`,
    tool: 'chat'
  }
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function ChatBox({ user }) {
  const [sessionId, setSessionId]   = useState('')
  const [messages, setMessages]     = useState([])
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [listening, setListening]   = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [isOnline, setIsOnline]     = useState(null) // null=checking, true/false
  const bottomRef      = useRef(null)
  const fileRef        = useRef(null)
  const recognitionRef = useRef(null)

  // ── Check backend on mount — NEVER crashes if offline ─────────────────
  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)

    fetch(`${API}/new-session`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('not ok'); return r.json() })
      .then(d => {
        if (cancelled) return
        setSessionId(d.session_id)
        setIsOnline(true)
      })
      .catch(() => {
        if (cancelled) return
        setIsOnline(false)
        setSessionId('offline-' + Math.random().toString(36).slice(2, 8))
      })
      .finally(() => clearTimeout(timer))

    return () => { cancelled = true; controller.abort() }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // ── Send message ───────────────────────────────────────────────────────
  const sendMessage = async (text) => {
    const msg = (text || input).trim()
    if (!msg && !uploadFile) return
    setInput('')
    setLoading(true)

    try {
      if (uploadFile) {
        const savedFile = uploadFile
        setMessages(p => [...p, {
          role: 'user',
          content: `${savedFile.name}${msg ? ` — ${msg}` : ''}`,
          isFile: true
        }])
        setUploadFile(null)

        if (isOnline) {
          const form = new FormData()
          form.append('file', savedFile)
          form.append('session_id', sessionId)
          form.append('question', msg || 'Summarize this file.')
          const res  = await fetch(`${API}/upload`, { method: 'POST', body: form })
          const data = await res.json()
          setMessages(p => [...p, { role: 'assistant', content: data.reply, tool: 'chat' }])
        } else {
          setMessages(p => [...p, {
            role: 'assistant',
            content: 'File analysis requires the backend.\n\nRun: cd backend && python main.py',
            tool: 'chat'
          }])
        }
      } else {
        setMessages(p => [...p, { role: 'user', content: msg }])

        if (isOnline) {
          const res = await fetch(`${API}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ session_id: sessionId, message: msg })
          })
          if (!res.ok) throw new Error(`Server responded with ${res.status}`)
          const data = await res.json()
          setMessages(p => [...p, { role: 'assistant', content: data.reply, tool: data.tool || 'chat' }])
        } else {
          await new Promise(r => setTimeout(r, 500))
          const data = getMockReply(msg)
          setMessages(p => [...p, { role: 'assistant', content: data.reply, tool: data.tool }])
        }
      }
    } catch (err) {
      setIsOnline(false)
      setMessages(p => [...p, {
        role: 'assistant',
        content: `Connection lost. Make sure your backend is running:\n  cd backend\n  python main.py`,
        tool: 'chat'
      }])
    } finally {
      setLoading(false)
    }
  }

  // ── Clear chat ─────────────────────────────────────────────────────────
  const clearChat = () => {
    if (isOnline) {
      fetch(`${API}/clear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId })
      }).catch(() => {})
    }
    setMessages([])
  }

  // ── Voice input ────────────────────────────────────────────────────────
  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return alert('Voice input is not supported in this browser. Try Chrome.')
    if (listening) { recognitionRef.current?.stop(); setListening(false); return }
    const rec = new SR()
    rec.lang = 'en-US'
    rec.onresult = e => { setInput(e.results[0][0].transcript); setListening(false) }
    rec.onerror  = () => setListening(false)
    rec.onend    = () => setListening(false)
    rec.start()
    recognitionRef.current = rec
    setListening(true)
  }

  const initials = user?.name?.[0]?.toUpperCase() || '?'

  return (
    <>
      {/* Offline warning banner */}
      {isOnline === false && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 24px', fontSize: 12, flexShrink: 0,
          background: 'rgba(245,158,11,0.08)',
          borderBottom: '1px solid rgba(245,158,11,0.25)',
          color: '#f59e0b'
        }}>
          <IconWifiOff size={13} />
          Backend offline — demo mode active. Run{' '}
          <code style={{ background:'rgba(245,158,11,0.15)', padding:'1px 6px', borderRadius:4, fontFamily:'monospace' }}>
            python main.py
          </code>{' '}
          in /backend to enable full AI.
        </div>
      )}

      {/* Messages */}
      <div className="messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><IconSparkle size={40} /></div>
            <h3>What can I help you with?</h3>
            <p>
              {isOnline === null
                ? 'Connecting to backend...'
                : isOnline
                  ? 'I have access to live tools — weather, news, currency, calculator and more.'
                  : 'Demo mode active. Try "what is today date" or "calculate 50 * 3".'}
            </p>
            <div className="tool-grid">
              {TOOLS.map(t => (
                <div key={t.key} className="tool-card" onClick={() => sendMessage(t.hint)}>
                  <span className="tool-card-icon"><t.Icon size={20} /></span>
                  <div className="tool-card-name">{t.name}</div>
                  <div className="tool-card-hint">"{t.hint}"</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`message ${m.role}`}>
              <div className="msg-avatar">
                {m.role === 'user' ? initials : <IconBolt size={14} />}
              </div>
              <div className="bubble">
                {m.isFile && <span className="file-label"><IconAttach size={13} /> </span>}
                {m.content}
                {m.tool && TOOL_MAP[m.tool] && (() => {
                  const T = TOOL_MAP[m.tool]
                  return <div className="tool-badge"><T.Icon size={12} /> {T.label}</div>
                })()}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="message assistant">
            <div className="msg-avatar"><IconBolt size={14} /></div>
            <div className="bubble typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* File preview */}
      {uploadFile && (
        <div className="file-preview">
          <IconAttach size={14} />
          {uploadFile.name}
          <button onClick={() => setUploadFile(null)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      {/* Input bar */}
      <div className="input-area">
        <div className="input-bar">
          <button className="bar-btn" onClick={() => fileRef.current?.click()} title="Attach file">
            <IconAttach size={17} />
            <input
              ref={fileRef} type="file" accept=".txt,.py,.md,.js,.json,.csv"
              style={{ display:'none' }}
              onChange={e => { if (e.target.files[0]) setUploadFile(e.target.files[0]) }}
            />
          </button>

          <input
            className="text-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder={
              isOnline === null ? 'Connecting to backend...' :
              isOnline ? 'Ask anything — weather, news, math, currency...' :
              'Demo mode — try "what is today date" or "calculate 25 * 4"'
            }
          />

          <button className={`bar-btn ${listening ? 'active' : ''}`} onClick={toggleVoice} title="Voice input">
            <IconMic size={17} />
          </button>
          <button className="bar-btn" onClick={clearChat} title="Clear chat">
            <IconTrash size={17} />
          </button>
          <button className="send-btn" onClick={() => sendMessage()} disabled={loading || isOnline === null}>
            <IconSend size={16} />
          </button>
        </div>
        <p className="input-hint">
          {isOnline === false
            ? 'Offline demo — start backend for full AI · Enter to send'
            : 'Enter to send · Shift+Enter for newline · Click tool cards to try examples'}
        </p>
      </div>
    </>
  )
}