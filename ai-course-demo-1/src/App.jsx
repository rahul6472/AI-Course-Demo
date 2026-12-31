import { useEffect, useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabaseClient'
import './App.css'

const SAMPLE_FAQS = [
  {
    id: 'order',
    category: 'Orders',
    question: 'Where is my order #SH-1042?',
    summary: 'Check estimated delivery and tracking status.',
    answer:
      'Demo update for order #SH-1042: Your fictional parcel is out for delivery today between 2:00 PM and 5:00 PM with courier SwiftDemo.',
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
      "Demo support hours: Monday to Saturday, 9:00 AM to 6:00 PM IST. Holiday hours on New Year's Eve run until 4:00 PM IST.",
  },
  {
    id: 'billing',
    category: 'Billing',
    question: 'How do I download my invoice?',
    summary: 'Get a copy of your sample payment receipt.',
    answer:
      'Demo billing help: Open your fictional Order History tab, select order #SH-1042, and click "Download Invoice (PDF)". No real charges are shown here.',
  },
  {
    id: 'shipping',
    category: 'Shipping',
    question: 'Do you offer express delivery?',
    summary: 'Compare standard and next-day demo shipping.',
    answer:
      'Demo shipping options: Standard delivery takes 3–5 business days (free over ₹999). Express Next-Day Demo delivery is available for ₹149 in metro cities.',
  },
  {
    id: 'account',
    category: 'Account',
    question: 'How do I update my email address?',
    summary: 'Manage your fictional profile contact info.',
    answer:
      'Demo account note: In a full app, you would verify your new email in Profile Settings. For this classroom demo, no real accounts or passwords are stored.',
  },
  {
    id: 'warranty',
    category: 'Warranty',
    question: 'What does the product warranty cover?',
    summary: 'Learn about our 1-year sample protection plan.',
    answer:
      'Demo warranty: Sample electronics include a 12-month limited warranty covering manufacturing defects, excluding accidental drops or water damage.',
  },
  {
    id: 'gift-cards',
    category: 'Gifts',
    question: 'How do I redeem a gift card?',
    summary: 'Apply fictional holiday voucher codes at checkout.',
    answer:
      'Demo gift card tip: Enter sample code NY2027-DEMO at checkout to simulate a ₹500 holiday credit. Gift card balances are fictional for this demo.',
  },
  {
    id: 'escalation',
    category: 'Support',
    question: 'Can I talk to a human agent?',
    summary: 'See how live handoff works in a real app.',
    answer:
      'Demo support note: In a production app, clicking "Talk to Agent" creates a support ticket. During this classroom demo, try clicking any FAQ card for instant sample answers!',
  },
]

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'support',
    text: 'Hi Rahul! Welcome to Sahaay, your modern customer-support demo. All data shown here is fictional sample data.',
  },
  {
    id: 2,
    sender: 'user',
    text: 'Can I check express delivery and holiday hours?',
  },
  {
    id: 3,
    sender: 'support',
    text: 'Of course! Try clicking the Shipping or Hours cards above, or ask about "billing", "warranty", "gift card", or "order".',
  },
  {
    id: 4,
    sender: 'support',
    text: 'Tip: Click the Rahul button in the top-right corner for a little New Year surprise! 🎉',
  },
]

const CONFETTI_COLORS = [
  '#fbbf24',
  '#f472b6',
  '#2dd4bf',
  '#818cf8',
  '#f87171',
  '#4ade80',
  '#fde047',
  '#ffffff',
]

function getDemoReply(message, faqs) {
  const lower = message.toLowerCase()
  const findById = (id) =>
    faqs.find((faq) => faq.id === id) || SAMPLE_FAQS.find((faq) => faq.id === id)

  if (lower.includes('order') || lower.includes('track') || lower.includes('sh-1042')) {
    return findById('order').answer
  }
  if (lower.includes('return') || lower.includes('refund') || lower.includes('exchange')) {
    return findById('returns').answer
  }
  if (lower.includes('hour') || lower.includes('time') || lower.includes('open') || lower.includes('holiday')) {
    return findById('hours').answer
  }
  if (lower.includes('invoice') || lower.includes('bill') || lower.includes('receipt') || lower.includes('pay')) {
    return findById('billing').answer
  }
  if (lower.includes('ship') || lower.includes('express') || lower.includes('deliver')) {
    return findById('shipping').answer
  }
  if (lower.includes('email') || lower.includes('account') || lower.includes('profile')) {
    return findById('account').answer
  }
  if (lower.includes('warranty') || lower.includes('guarantee') || lower.includes('repair')) {
    return findById('warranty').answer
  }
  if (lower.includes('gift') || lower.includes('card') || lower.includes('voucher') || lower.includes('promo')) {
    return findById('gift-cards').answer
  }
  if (lower.includes('human') || lower.includes('agent') || lower.includes('person') || lower.includes('help')) {
    return findById('escalation').answer
  }
  if (lower.includes('new year') || lower.includes('rahul') || lower.includes('party')) {
    return 'Happy New Year, Rahul! 🎉 Click the Rahul button in the top-right corner to launch the confetti celebration!'
  }

  return 'Thanks for trying Sahaay! Try asking about "order", "return", "hours", "billing", "shipping", "warranty", "gift card", or "agent".'
}

function ConfettiCanvas({ burstKey }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!burstKey) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId = 0
    const width = (canvas.width = window.innerWidth)
    const height = (canvas.height = window.innerHeight)

    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * width,
      y: Math.random() * -height * 0.6 - 20,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      vx: (Math.random() - 0.5) * 3.5,
      vy: 2.6 + Math.random() * 4.2,
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.22,
      shape: Math.random() > 0.35 ? 'rect' : 'circle',
      opacity: 1,
    }))

    const start = performance.now()
    const duration = 5200

    function frame(now) {
      const elapsed = now - start
      ctx.clearRect(0, 0, width, height)

      for (const p of pieces) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.03
        p.rotation += p.vr
        if (elapsed > duration - 1200) {
          p.opacity = Math.max(0, (duration - elapsed) / 1200)
        }

        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.fillStyle = p.color
        if (p.shape === 'rect') {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, p.h / 2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      if (elapsed < duration) {
        animationId = requestAnimationFrame(frame)
      } else {
        ctx.clearRect(0, 0, width, height)
      }
    }

    animationId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(animationId)
      ctx.clearRect(0, 0, width, height)
    }
  }, [burstKey])

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
}

function App() {
  const [faqs, setFaqs] = useState(SAMPLE_FAQS)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [dbStatus, setDbStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'not-configured'
  )
  const [statusMessage, setStatusMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [confettiBurst, setConfettiBurst] = useState(0)
  const messagesEndRef = useRef(null)

  const categories = useMemo(
    () => ['All', ...new Set(faqs.map((faq) => faq.category))],
    [faqs]
  )

  const filteredFaqs = useMemo(
    () =>
      selectedCategory === 'All'
        ? faqs
        : faqs.filter((faq) => faq.category === selectedCategory),
    [faqs, selectedCategory]
  )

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [messages.length])

  function triggerNewYearCelebration() {
    setShowCelebration(true)
    setConfettiBurst((count) => count + 1)
  }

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
      setStatusMessage(
        `Message shown locally, but could not save to Supabase: ${error.message}`
      )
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
      <ConfettiCanvas burstKey={confettiBurst} />

      {showCelebration && (
        <div
          className="holiday-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="holiday-title"
          onClick={() => setShowCelebration(false)}
        >
          <div
            className="holiday-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="holiday-emojis" aria-hidden="true">
              🎉 ✨ 🥂 🎊
            </div>
            <h2 id="holiday-title" className="holiday-title">
              Happy New Year, Rahul!
            </h2>
            <p className="holiday-subtitle">
              Wishing you a joyful holiday season and an incredible year ahead
              filled with exciting builds and great memories.
            </p>
            <div className="holiday-actions">
              <button
                type="button"
                className="holiday-btn primary"
                onClick={triggerNewYearCelebration}
              >
                More confetti!
              </button>
              <button
                type="button"
                className="holiday-btn secondary"
                onClick={() => setShowCelebration(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              S
            </div>
            <div>
              <div className="brand-name">Sahaay</div>
              <div className="brand-tagline">Customer Support Studio</div>
            </div>
          </div>

          <div className="badge-group">
            <span
              className={`status-badge ${dbStatus === 'connected' ? 'connected' : ''}`}
            >
              <span className="status-dot" aria-hidden="true" />
              {badgeLabel}
            </span>
            <span className="demo-badge" aria-label="This site uses demo data only">
              Demo data
            </span>
            <button
              type="button"
              className="rahul-button"
              onClick={triggerNewYearCelebration}
              aria-label="Celebrate Happy New Year, Rahul"
            >
              <span aria-hidden="true">🎉</span>
              Rahul
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <span className="hero-pill">
            ✨ Holiday Edition · Fictional Classroom Demo
          </span>
          <h1>Friendly support, sleek &amp; ready to explore.</h1>
          <p>
            Browse nine synthetic customer-support examples, filter by category,
            or chat with Sahaay below. Tap <strong>Rahul</strong> in the top-right
            corner anytime for a New Year celebration.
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
          <div className="section-header">
            <h2 id="faq-heading" className="section-title">
              Popular questions
            </h2>
            <span className="section-count">
              Showing {filteredFaqs.length} of {faqs.length} examples
            </span>
          </div>

          <div className="filter-row" role="tablist" aria-label="Filter FAQs by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="faq-grid">
            {filteredFaqs.map((faq) => (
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
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about an order, billing, shipping, warranty, gift card..."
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
