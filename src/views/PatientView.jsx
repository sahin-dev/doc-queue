import { useState, useCallback } from 'react'
import { loadChambers } from '../utils/storage'
import { calcAvgMs } from '../utils/helpers'
import { usePolling } from '../hooks/usePolling'
import Badge from '../components/Badge'
import Ticker from '../components/Ticker'
import QueueProgress from '../components/QueueProgress'
import TokenChecker from '../components/TokenChecker'
import { headingStyle, subhead, card, inp, backBtn, btnStyle } from '../styles/sharedStyles'

// ─── PatientView ──────────────────────────────────────────────────────────────

/**
 * Patient-facing view: search by chamber code, see live queue status,
 * check personal token position / ETA.
 *
 * @param {{
 *   chambers: Record<string, object>,
 *   onNav:    (view: string) => void,
 * }} props
 */
export default function PatientView({ chambers, onNav }) {
  const [query, setQuery]               = useState('')
  const [found, setFound]               = useState(null)
  const [notFound, setNotFound]         = useState(false)
  const [localChambers, setLocalChambers] = useState(chambers)

  // ── Auto-refresh every 5 s ──
  const refresh = useCallback(async () => {
    const fresh = await loadChambers()
    setLocalChambers(fresh)
    if (found) setFound(fresh[found.id] ?? found)
  }, [found])

  usePolling(refresh, 5000, true)

  function handleSearch() {
    const q = query.toUpperCase().trim()
    const c = localChambers[q]
    if (c) { setFound(c); setNotFound(false) }
    else   { setFound(null); setNotFound(true) }
  }

  const avgMs    = calcAvgMs(found?.tokenTimes)
  const allOpen  = Object.values(localChambers).filter((c) => c.status === 'open')

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 20px' }}>
      <button onClick={() => onNav('home')} style={backBtn}>← Back</button>
      <h2 style={headingStyle}>Find a Chamber</h2>

      {/* ── Search bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 0,
          marginBottom: 24,
          background: '#0f172a',
          border: '1px solid #334155',
          borderRadius: 14,
          overflow: 'hidden',
          transition: 'border-color 0.2s, box-shadow 0.2s',
          boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = '#3b82f6';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.15), 0 2px 12px rgba(0,0,0,0.2)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = '#334155';
          e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.2)';
        }}
      >
        {/* Search icon */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 14px',
            color: '#64748b',
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          🔍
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
            padding: '14px 4px 14px 0',
            fontFamily: "'DM Sans', sans-serif",
            letterSpacing: 0.5,
          }}
          placeholder="Enter Chamber Code (e.g. AB12C3D)"
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button
          onClick={handleSearch}
          style={{
            flexShrink: 0,
            padding: '14px 24px',
            background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 700,
            fontFamily: 'inherit',
            letterSpacing: 0.3,
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          Search
        </button>
      </div>

      {notFound && (
        <p style={{ color: '#f87171', fontSize: 14 }}>No chamber found with that code.</p>
      )}

      {/* ── Result card ── */}
      {found && (
        <div style={{ ...card, border: '1px solid #1d4ed860' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 16,
            }}
          >
            <div>
              <h3 style={{ color: '#f1f5f9', fontWeight: 800, fontSize: 18, marginBottom: 4 }}>
                {found.name}
              </h3>
              <p style={{ color: '#64748b', fontSize: 13 }}>
                {found.specialty} · {found.location}
              </p>
            </div>
            <Badge color={found.status === 'open' ? 'green' : 'red'}>
              {found.status === 'open' ? '● Open' : '● Closed'}
            </Badge>
          </div>

          {/* Queue status */}
          {found.status === 'open' && found.totalPatients > 0 && (
            <>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 16 }}>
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
                    Now Seeing
                  </p>
                  <Ticker value={found.currentToken} />
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <QueueProgress
                    current={found.currentToken}
                    total={found.totalPatients}
                    avgMs={avgMs}
                  />
                  <p style={{ color: '#64748b', fontSize: 12, marginTop: 6 }}>
                    {found.totalPatients -
                      found.currentToken -
                      (found.skippedTokens ?? []).filter((s) => s.token > found.currentToken)
                        .length}{' '}
                    active patients remaining
                    {(found.skippedTokens ?? []).length > 0 && (
                      <span style={{ color: '#78350f', marginLeft: 6 }}>
                        · {(found.skippedTokens ?? []).length} absent
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <TokenChecker chamber={found} avgMs={avgMs} />
            </>
          )}

          {found.status === 'open' && found.totalPatients === 0 && (
            <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>
              Chamber is open. Queue not started yet.
            </p>
          )}

          {found.status === 'closed' && (
            <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>
              🔒 This chamber is currently closed.
            </p>
          )}

          <p style={{ color: '#334155', fontSize: 11, marginTop: 10, textAlign: 'right' }}>
            Auto-refreshes every 5s
          </p>
        </div>
      )}

      {/* ── Open chambers list (when no search result shown) ── */}
      {allOpen.length > 0 && !found && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ ...subhead, marginBottom: 16 }}>Currently Open Chambers</h3>
          {allOpen.map((c) => (
            <div
              key={c.id}
              onClick={() => { setQuery(c.id); setFound(c); setNotFound(false) }}
              style={{
                ...card,
                cursor: 'pointer',
                marginBottom: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#3b82f6')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#1e293b')}
            >
              <div>
                <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15, marginBottom: 2 }}>
                  {c.name}
                </p>
                <p style={{ color: '#64748b', fontSize: 12 }}>
                  {c.specialty} · {c.location}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Badge color="green">Open</Badge>
                {c.totalPatients > 0 && (
                  <p style={{ color: '#94a3b8', fontSize: 12, marginTop: 4 }}>
                    Token #{c.currentToken} / {c.totalPatients}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
