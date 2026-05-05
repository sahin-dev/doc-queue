import { useState } from 'react'
import { formatDuration } from '../utils/helpers'
import { inp, btnStyle } from '../styles/sharedStyles'

// ─── TokenChecker ─────────────────────────────────────────────────────────────

/**
 * Lets a patient enter their token number and see their position / ETA.
 *
 * @param {{
 *   chamber: object,
 *   avgMs:   number|null,
 * }} props
 */
export default function TokenChecker({ chamber, avgMs }) {
  const [myToken, setMyToken] = useState('')
  const [result, setResult]   = useState(null)

  const skippedSet = new Set((chamber.skippedTokens ?? []).map((s) => s.token))

  function tokensAhead(token) {
    let count = 0
    for (let t = chamber.currentToken + 1; t <= token; t++) {
      if (!skippedSet.has(t)) count++
    }
    return count
  }

  function check() {
    const t = parseInt(myToken, 10)
    if (!t || t < 1 || t > chamber.totalPatients) {
      setResult({ error: `Enter a valid token between 1 and ${chamber.totalPatients}` })
      return
    }
    if (skippedSet.has(t)) {
      setResult({ skipped: true, token: t })
      return
    }
    if (t < chamber.currentToken) {
      setResult({ done: true, token: t })
    } else if (t === chamber.currentToken) {
      setResult({ current: true, token: t })
    } else {
      const ahead = tokensAhead(t)
      setResult({ ahead, token: t, wait: avgMs ? formatDuration(ahead * avgMs) : null })
    }
  }

  const resultBg = result?.error   ? '#4a0d0d'
    : result?.done    ? '#1e293b'
    : result?.skipped ? '#1c1108'
    : result?.current ? '#0d4a2c'
    : '#0d2a4a'

  const resultBorder = result?.error   ? '#dc2626'
    : result?.done    ? '#334155'
    : result?.skipped ? '#d97706'
    : result?.current ? '#16a34a'
    : '#2563eb'

  return (
    <div style={{ borderTop: '1px solid #1e293b', paddingTop: 14, marginTop: 8 }}>
      <p style={{ color: '#94a3b8', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
        🎫 Check your token position
      </p>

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
            padding: '0 12px',
            color: '#64748b',
            fontSize: 14,
            flexShrink: 0,
          }}
        >
          #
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
            padding: '12px 4px 12px 0',
            fontFamily: "'DM Sans', sans-serif",
          }}
          type="number"
          placeholder="Enter your token number"
          min={1}
          max={chamber.totalPatients}
          value={myToken}
          onChange={(e) => setMyToken(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && check()}
        />
        <button
          onClick={check}
          style={{
            flexShrink: 0,
            padding: '12px 20px',
            background: '#1e293b',
            color: '#e2e8f0',
            border: 'none',
            borderLeft: '1px solid #334155',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 700,
            fontFamily: 'inherit',
            letterSpacing: 0.3,
            transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#334155')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#1e293b')}
        >
          Check
        </button>
      </div>

      {result && (
        <div
          style={{
            marginTop: 10,
            padding: '12px 16px',
            borderRadius: 10,
            background: resultBg,
            border: `1px solid ${resultBorder}`,
          }}
        >
          {result.error && (
            <p style={{ color: '#f87171', fontSize: 13 }}>{result.error}</p>
          )}
          {result.skipped && (
            <p style={{ color: '#f59e0b', fontSize: 14, fontWeight: 700 }}>
              ⚠️ Token #{result.token} was marked absent. Please check with the assistant.
            </p>
          )}
          {result.done && (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>
              Token #{result.token} has already been seen.
            </p>
          )}
          {result.current && (
            <p style={{ color: '#4ade80', fontSize: 14, fontWeight: 700 }}>
              🟢 It&apos;s your turn now! Token #{result.token} is being seen.
            </p>
          )}
          {result.ahead != null && (
            <>
              <p style={{ color: '#60a5fa', fontSize: 14, fontWeight: 700 }}>
                🕐 {result.ahead} patient{result.ahead !== 1 ? 's' : ''} ahead of you
              </p>
              {result.wait && avgMs && (
                <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
                  Estimated wait:{' '}
                  <strong style={{ color: '#38bdf8' }}>{result.wait}</strong>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
