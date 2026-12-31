import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabaseClient'
import './App.css'

const SAMPLE_FAQS = [
  {
    id: 'order',
    category: 'Orders',
    question: 'Where is my order #SH-1042?',
    summary: 'Check estimated delivery and tracking status.',
    answer:
      'Demo update for order #SH-1042: Your fictional parcel is out for delivery today between 2:00 PM and 5:00 PM.',
  },
  {
    id: 'returns',
    category: 'Returns',
    question: 'How do I return an item?',
    summary: 'See our simple 14-day return window.',
    answer:
      'Demo return policy: Unused items can be returned within 14 days of delivery using the prepaid label inside your sample confirmation email.',
  },
  {
    id: 'hours',
    category: 'Hours',
    question: 'When is support available?',
    summary: 'View sample customer care hours.',
    answer:
      'Demo support hours: Monday to Saturday, 9:00 AM to 6:00 PM IST. Messages sent outside these hours receive a reply the next morning.',
  },
]

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'support',
    text: 'Hi! Welcome to Sahaay, your sample customer-support helper. Click an FAQ card above or type a message below to try it out.',
  },
  {
    id: 2,
    sender: 'user',
    text: 'Can I ask about a fictional order?',
  },
  {
    id: 3,
    sender: 'support',
    text: 'Yes! All replies here use pre-written demo data only—no real orders, accounts, or live AI calls.',
  },
]

function getDemoReply(message, faqs) {
  const lower = message.toLowerCase()

  const orderFaq = faqs.find((faq) => faq.id === 'order') || SAMPLE_FAQS[0]
  const returnsFaq = faqs.find((faq) => faq.id === 'returns') || SAMPLE_FAQS[1]
  const hoursFaq = faqs.find((faq) => faq.id === 'hours') || SAMPLE_FAQS[2]

  if (lower.includes('order') || lower.includes('track') || lower.includes('sh-1042')) {
    return orderFaq.answer
  }

  if (lower.includes('return') || lower.includes('refund') || lower.includes('exchange')) {
    return returnsFaq.answer
  }

  if (lower.includes('hour') || lower.includes('time') || lower.includes('open') || lower.includes('available')) {
    return hoursFaq.answer
  }

  return 'Thanks for trying Sahaay! This is a classroom demo with pre-written replies, so try asking about "order", "return", or "hours".'
}

function App() {
  const [faqs, setFaqs] = useState(SAMPLE_FAQS)
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [dbStatus, setDbStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'not-configured'
  )
  const [statusMessage, setStatusMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let isMounted = true

    async function loadData() {
      try {
        const [faqResult, messageResult] = await Promise.all([
          supabase
            .from('faqs')
            .select('id, category, question, summary, answer')
            .order('sort_order', { ascending: true }),
          supabase
            .from('messages')
            .select('id, sender, text, created_at')
            .order('created_at', { ascending: true }),
        ])

        if (!isMounted) return

        if (faqResult.error) throw faqResult.error
        if (messageResult.error) throw messageResult.error

        if (faqResult.data && faqResult.data.length > 0) {
          setFaqs(faqResult.data)
        }

        if (messageResult.data && messageResult.data.length > 0) {
          setMessages(messageResult.data)
        }

        setDbStatus('connected')
        setStatusMessage('')
      } catch (error) {
        if (!isMounted) return
        setDbStatus('error')
        setStatusMessage(
          `Using local demo data for now. Could not read from Supabase (${error.message}).`
        )
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [])

  async function addMessagePair(userText, replyText) {
    const baseId = Date.now()
    const localPair = [
      { id: baseId, sender: 'user', text: userText },
      { id: baseId + 1, sender: 'support', text: replyText },
    ]

    setMessages((current) => [...current, ...localPair])

    if (!isSupabaseConfigured || !supabase || dbStatus !== 'connected') {
      return
    }

    setIsSaving(true)
    const { data, error } = await supabase
      .from('messages')
      .insert([
        { sender: 'user', text: userText },
        { sender: 'support', text: replyText },
      ])
      .select('id, sender, text, created_at')

    setIsSaving(false)

    if (error) {
      setStatusMessage(`Message shown locally, but could not save to Supabase: ${error.message}`)
      return
    }

    if (data && data.length === 2) {
      setMessages((current) => [
        ...current.filter((item) => item.id !== baseId && item.id !== baseId + 1),
        ...data,
      ])
    }
  }

  function handleFaqClick(faq) {
    addMessagePair(faq.question, faq.answer)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = inputValue.trim()
    if (!trimmed) return

    addMessagePair(trimmed, getDemoReply(trimmed, faqs))
    setInputValue('')
  }

  const badgeLabel =
    dbStatus === 'connected'
      ? 'Supabase connected'
      : dbStatus === 'connecting'
        ? 'Connecting...'
        : 'Local demo mode'

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              S
            </div>
            <div>
              <div className="brand-name">Sahaay</div>
              <div className="brand-tagline">Customer Support Demo</div>
            </div>
          </div>

          <div className="badge-group">
            <span
              className={`status-badge ${dbStatus === 'connected' ? 'connected' : ''}`}
            >
              {badgeLabel}
            </span>
            <span className="demo-badge" aria-label="This site uses demo data only">
              Demo data
            </span>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h1>Friendly support, ready to explore.</h1>
          <p>
            Sahaay is a small classroom demo of a customer-support home page. Every
            question, order number, and reply below is fictional sample data.
          </p>
        </section>

        {dbStatus === 'not-configured' && (
          <div className="info-banner" role="status">
            <strong>Ready to connect Supabase:</strong> copy <code>.env.example</code> to{' '}
            <code>.env.local</code>, add your public Supabase URL and publishable/anon key,
            and run <code>supabase/schema.sql</code> in the Supabase SQL Editor. Until then,
            Sahaay uses local demo data.
          </div>
        )}

        {statusMessage && (
          <div className="info-banner warning" role="status">
            {statusMessage}
          </div>
        )}

        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="section-title">
            Popular questions
          </h2>
          <div className="faq-grid">
            {faqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                className="faq-card"
                onClick={() => handleFaqClick(faq)}
              >
                <span className="faq-tag">{faq.category}</span>
                <span className="faq-question">{faq.question}</span>
                <span className="faq-summary">{faq.summary}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="chat-card" aria-labelledby="chat-heading">
          <div className="chat-header">
            <div>
              <div id="chat-heading" className="chat-title">
                Sahaay Help Chat
              </div>
              <div className="chat-subtitle">
                {dbStatus === 'connected'
                  ? 'Messages are saved to your Supabase demo table (no live AI)'
                  : 'Sample conversation using pre-written replies (no live AI)'}
              </div>
            </div>
            <span className="demo-badge">Demo data</span>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`bubble-row ${message.sender}`}>
                <div className={`bubble ${message.sender}`}>
                  <span className="bubble-sender">
                    {message.sender === 'user' ? 'You' : 'Sahaay'}
                  </span>
                  {message.text}
                </div>
              </div>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about an order, return, or support hours..."
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              aria-label="Type your message"
            />
            <button
              type="submit"
              className="send-button"
              disabled={!inputValue.trim() || isSaving}
            >
              {isSaving ? 'Saving...' : 'Send'}
            </button>
          </form>
        </section>
      </main>

      <footer className="footer">
        Sahaay — Classroom demo using fictional demo data only. No authentication or live AI calls.
      </footer>
    </div>
  )
}

export default App
