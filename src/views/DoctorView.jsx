import { useState, useCallback } from 'react'
import { genId, calcAvgMs, formatDuration } from '../utils/helpers'
import { loadChambers } from '../utils/storage'
import { usePolling } from '../hooks/usePolling'
import Badge from '../components/Badge'
import Ticker from '../components/Ticker'
import QueueProgress from '../components/QueueProgress'
import TokenHistory from '../components/TokenHistory'
import AddPatientsPanel from '../components/AddPatientsPanel'
import { headingStyle, subhead, card, inp, backBtn, btnStyle } from '../styles/sharedStyles'

// ─── DoctorView ───────────────────────────────────────────────────────────────

/**
 * Full doctor / assistant portal: login, create chamber, manage queue.
 *
 * @param {{
 *   chambers:    Record<string, object>,
 *   setChambers: (c: object) => Promise<void>,
 *   onNav:       (view: string) => void,
 * }} props
 */
export default function DoctorView({ chambers, setChambers, onNav }) {
  const [step, setStep]               = useState('login') // 'login' | 'manage'
  const [activeChamber, setActiveChamber] = useState(null)
  const [creating, setCreating]       = useState(false)
  const [inputCode, setInputCode]     = useState('')
  const [form, setForm]               = useState({ name: '', specialty: '', location: '', pin: '' })
  const [error, setError]             = useState('')
  const [totalInput, setTotalInput]   = useState('')
  const [advanceNote, setAdvanceNote] = useState('')
  const [skipConfirm, setSkipConfirm] = useState(false)

  const chamber = activeChamber ? chambers[activeChamber] : null

  // ── Auto-refresh active chamber from storage ──
  const refreshChamber = useCallback(async () => {
    if (!activeChamber) return
    const fresh = await loadChambers()
    if (fresh[activeChamber]) setChambers(fresh)
  }, [activeChamber, setChambers])

  usePolling(refreshChamber, 3000, !!activeChamber)

  // ── Derived ──
  const avgMs     = calcAvgMs(chamber?.tokenTimes)
  const isQueueOn = chamber?.totalPatients > 0
  const isAtEnd   = chamber?.currentToken >= chamber?.totalPatients

  // ── Actions ──
  function handleLogin() {
    const c = chambers[inputCode.toUpperCase()]
    if (!c)              { setError('Chamber not found.'); return }
    if (c.pin !== form.pin) { setError('Wrong PIN.'); return }
    setActiveChamber(inputCode.toUpperCase())
    setStep('manage')
  }

  async function handleCreate() {
    if (!form.name || !form.specialty || !form.location || !form.pin) {
      setError('All fields required.'); return
    }
    const id = genId()
    const newChamber = {
      id,
      name: form.name,
      specialty: form.specialty,
      location: form.location,
      pin: form.pin,
      status: 'closed',
      currentToken: 0,
      totalPatients: 0,
      createdAt: Date.now(),
      tokenTimes: [],
      openedAt: null,
    }
    await setChambers({ ...chambers, [id]: newChamber })
    setActiveChamber(id)
    setStep('manage')
  }

  async function toggleStatus() {
    if (!chamber) return
    const isOpening = chamber.status === 'closed'
    await setChambers({
      ...chambers,
      [activeChamber]: {
        ...chamber,
        status:        isOpening ? 'open' : 'closed',
        openedAt:      isOpening ? Date.now() : null,
        currentToken:  isOpening ? 0 : chamber.currentToken,
        totalPatients: isOpening ? 0 : chamber.totalPatients,
        tokenTimes:    isOpening ? [] : chamber.tokenTimes,
      },
    })
  }

  async function startQueue() {
    const total = parseInt(totalInput, 10)
    if (!total || total < 1) { setError('Enter valid patient count.'); return }
    await setChambers({
      ...chambers,
      [activeChamber]: {
        ...chamber,
        totalPatients: total,
        currentToken:  1,
        tokenTimes:    [{ token: 1, time: Date.now() }],
      },
    })
    setTotalInput('')
    setError('')
  }

  async function advanceToken() {
    if (!chamber || isAtEnd) return
    const next = chamber.currentToken + 1
    await setChambers({
      ...chambers,
      [activeChamber]: {
        ...chamber,
        currentToken: next,
        tokenTimes:   [...(chamber.tokenTimes ?? []), { token: next, time: Date.now() }],
      },
    })
    flash(`✓ Advanced to Token #${next}`)
  }

  async function skipToken() {
    if (!chamber || isAtEnd) return
    const skipped = chamber.currentToken
    const next    = skipped + 1
    await setChambers({
      ...chambers,
      [activeChamber]: {
        ...chamber,
        currentToken:  next,
        tokenTimes:    [...(chamber.tokenTimes ?? []), { token: next, time: Date.now() }],
        skippedTokens: [...(chamber.skippedTokens ?? []), { token: skipped, time: Date.now() }],
      },
    })
    setSkipConfirm(false)
    flash(`⏭ Skipped Token #${skipped} — Now on #${next}`)
  }

  async function addPatients(n) {
    const newTotal = chamber.totalPatients + n
    await setChambers({
      ...chambers,
      [activeChamber]: { ...chamber, totalPatients: newTotal },
    })
    flash(`➕ Added ${n} patient${n > 1 ? 's' : ''} — Queue now ${newTotal}`)
  }

  function flash(msg) {
    setAdvanceNote(msg)
    setTimeout(() => setAdvanceNote(''), 2500)
  }

  // ════════════════════════════════════════════════════════════════════
  // Render: Login / Create
  // ════════════════════════════════════════════════════════════════════
  if (step === 'login') return (
    <div style={{ maxWidth: 420, margin: '0 auto', padding: '40px 20px' }}>
      <button onClick={() => onNav('home')} style={backBtn}>← Back</button>
      <h2 style={headingStyle}>Doctor / Assistant Portal</h2>

      {!creating ? (
        <>
          <div style={card}>
            <h3 style={subhead}>Access Existing Chamber</h3>
            <input
              style={inp}
              placeholder="Chamber Code (e.g. AB12C3D)"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
            />
            <input
              style={inp}
              placeholder="PIN"
              type="password"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
            />
            {error && <p style={{ color: '#f87171', fontSize: 13, marginTop: 4 }}>{error}</p>}
            <button onClick={handleLogin} style={btnStyle('primary')}>Access Chamber</button>
          </div>

          <div style={{ textAlign: 'center', margin: '20px 0', color: '#475569', fontSize: 13 }}>
            — or —
          </div>

          <button onClick={() => { setCreating(true); setError('') }} style={btnStyle('secondary')}>
            + Create New Chamber
          </button>
        </>
      ) : (
        <div style={card}>
          <h3 style={subhead}>Create New Chamber</h3>
          {['name', 'specialty', 'location'].map((f) => (
            <input
              key={f}
              style={inp}
              placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
              value={form[f]}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            />
          ))}
          <input
            style={inp}
            placeholder="Set PIN (remember this!)"
            type="password"
            value={form.pin}
            onChange={(e) => setForm({ ...form, pin: e.target.value })}
          />
          {error && <p style={{ color: '#f87171', fontSize: 13 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button onClick={handleCreate} style={btnStyle('primary')}>Create</button>
            <button onClick={() => setCreating(false)} style={btnStyle('ghost')}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )

  // ════════════════════════════════════════════════════════════════════
  // Render: Manage Chamber
  // ════════════════════════════════════════════════════════════════════
  if (step === 'manage' && chamber) return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 20px' }}>
      <button onClick={() => onNav('home')} style={backBtn}>← Back</button>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div>
            <h2 style={{ ...headingStyle, marginBottom: 4 }}>{chamber.name}</h2>
            <p style={{ color: '#64748b', fontSize: 13 }}>
              {chamber.specialty} · {chamber.location}
            </p>
          </div>
          <Badge color={chamber.status === 'open' ? 'green' : 'red'}>
            {chamber.status === 'open' ? '● Open' : '● Closed'}
          </Badge>
        </div>

        {/* Chamber code */}
        <div
          style={{
            marginTop: 12,
            padding: '8px 14px',
            borderRadius: 10,
            background: '#0f172a',
            border: '1px solid #1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ color: '#64748b', fontSize: 12 }}>Chamber Code:</span>
          <span
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 15,
              fontWeight: 700,
              color: '#38bdf8',
              letterSpacing: 2,
            }}
          >
            {activeChamber}
          </span>
          <button
            onClick={() => navigator.clipboard?.writeText(activeChamber)}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              fontSize: 11,
            }}
          >
            Copy
          </button>
        </div>
      </div>

      {/* ── Toggle Status ── */}
      <button
        onClick={toggleStatus}
        style={btnStyle(chamber.status === 'open' ? 'danger' : 'green')}
      >
        {chamber.status === 'open' ? '🔒 Close Chamber' : '🟢 Open Chamber'}
      </button>

      {/* ── Queue Management (open only) ── */}
      {chamber.status === 'open' && (
        <div style={{ marginTop: 24 }}>
          {!isQueueOn ? (
            /* Start queue */
            <div style={card}>
              <h3 style={subhead}>Start Patient Queue</h3>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  gap: 0,
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: 12,
                  overflow: 'hidden',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  marginBottom: 10,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.12)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#334155';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 14px',
                    color: '#64748b',
                    fontSize: 16,
                    flexShrink: 0,
                  }}
                >
                  👥
                </div>
                <input
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#f1f5f9',
                    fontSize: 15,
                    fontWeight: 500,
                    padding: '13px 4px 13px 0',
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                  type="number"
                  placeholder="Total patients today"
                  min={1}
                  value={totalInput}
                  onChange={(e) => setTotalInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && startQueue()}
                />
              </div>
              {error && <p style={{ color: '#f87171', fontSize: 13 }}>{error}</p>}
              <button onClick={startQueue} style={btnStyle('primary')}>▶ Start Queue</button>
            </div>
          ) : (
            <>
              {/* Token display */}
              <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <p
                    style={{
                      color: '#64748b',
                      fontSize: 11,
                      marginBottom: 6,
                      textTransform: 'uppercase',
                      letterSpacing: 1,
                    }}
                  >
                    Current Token
                  </p>
                  <Ticker value={chamber.currentToken} />
                </div>
                <QueueProgress
                  current={chamber.currentToken}
                  total={chamber.totalPatients}
                  avgMs={avgMs}
                />
              </div>

              {/* Advance / skip */}
              {!isAtEnd ? (
                <div style={{ marginTop: 12 }}>
                  <button
                    onClick={advanceToken}
                    style={{
                      ...btnStyle('primary'),
                      fontSize: 16,
                      padding: '14px 28px',
                      background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
                      boxShadow: '0 4px 20px #3b82f640',
                    }}
                  >
                    ⏭ Call Next Patient — Token #{chamber.currentToken + 1}
                  </button>

                  {/* Skip absent */}
                  {!skipConfirm ? (
                    <button
                      onClick={() => setSkipConfirm(true)}
                      style={{
                        ...btnStyle('ghost'),
                        marginTop: 8,
                        color: '#f59e0b',
                        border: '1px solid #78350f',
                        background: '#1c1108',
                      }}
                    >
                      ⚠️ Mark Token #{chamber.currentToken} as Absent
                    </button>
                  ) : (
                    <div
                      style={{
                        marginTop: 8,
                        padding: '14px 16px',
                        borderRadius: 12,
                        background: '#1c1108',
                        border: '1px solid #d97706',
                      }}
                    >
                      <p style={{ color: '#fbbf24', fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                        Mark Token #{chamber.currentToken} as absent and skip to #
                        {chamber.currentToken + 1}?
                      </p>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={skipToken}
                          style={{
                            ...btnStyle('secondary'),
                            flex: 1,
                            marginTop: 0,
                            background: '#78350f',
                            color: '#fde68a',
                            border: 'none',
                          }}
                        >
                          Yes, Skip Token
                        </button>
                        <button
                          onClick={() => setSkipConfirm(false)}
                          style={{ ...btnStyle('ghost'), flex: 1, marginTop: 0 }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {advanceNote && (
                    <p style={{ color: '#4ade80', fontSize: 13, marginTop: 8 }}>{advanceNote}</p>
                  )}
                </div>
              ) : (
                /* All done */
                <div style={{ ...card, textAlign: 'center', marginTop: 12 }}>
                  <span style={{ fontSize: 32 }}>🎉</span>
                  <p style={{ color: '#4ade80', fontWeight: 700, marginTop: 8 }}>
                    All patients seen today!
                  </p>
                  <p style={{ color: '#475569', fontSize: 13, marginTop: 4 }}>
                    Add more patients below if needed.
                  </p>
                </div>
              )}

              {/* Add patients */}
              <div style={{ marginTop: 12 }}>
                <AddPatientsPanel
                  totalPatients={chamber.totalPatients}
                  onAdd={addPatients}
                />
                {advanceNote && !isAtEnd && (
                  <p style={{ color: '#4ade80', fontSize: 13, marginTop: 8 }}>{advanceNote}</p>
                )}
              </div>

              {/* Token history */}
              <TokenHistory
                tokenTimes={chamber.tokenTimes}
                skippedTokens={chamber.skippedTokens}
              />
            </>
          )}
        </div>
      )}

      {chamber.status === 'closed' && (
        <div style={{ ...card, textAlign: 'center', marginTop: 20, color: '#475569' }}>
          <span style={{ fontSize: 32 }}>🔒</span>
          <p style={{ marginTop: 8 }}>Chamber is closed. Open it to start a queue.</p>
        </div>
      )}
    </div>
  )

  return null
}
