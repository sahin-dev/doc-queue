import { timeAgo } from '../utils/helpers'
import Badge from './Badge'
import { card, subhead } from '../styles/sharedStyles'

// ─── TokenHistory ─────────────────────────────────────────────────────────────

/**
 * Scrollable log of token events (seen / absent).
 *
 * @param {{
 *   tokenTimes:     Array<{token: number, time: number}>,
 *   skippedTokens:  Array<{token: number, time: number}>,
 * }} props
 */
export default function TokenHistory({ tokenTimes = [], skippedTokens = [] }) {
  if (tokenTimes.length <= 1 && skippedTokens.length === 0) return null

  const skippedSet = new Set(skippedTokens.map((s) => s.token))

  const allEntries = [
    ...tokenTimes.map((t) => ({
      ...t,
      type: skippedSet.has(t.token) ? 'skipped_call' : 'seen',
    })),
    ...skippedTokens.map((s) => ({ ...s, type: 'skipped' })),
  ].sort((a, b) => b.time - a.time)

  return (
    <div style={{ ...card, marginTop: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <h3 style={{ ...subhead, marginBottom: 0 }}>Token History</h3>
        {skippedTokens.length > 0 && (
          <Badge color="amber">{skippedTokens.length} skipped</Badge>
        )}
      </div>

      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
        {allEntries.map((t, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '7px 0',
              borderBottom: '1px solid #1e293b',
              fontSize: 13,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {t.type === 'skipped' ? (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#f59e0b',
                    background: '#1c1108',
                    border: '1px solid #78350f',
                    padding: '1px 6px',
                    borderRadius: 6,
                    letterSpacing: 0.5,
                  }}
                >
                  ABSENT
                </span>
              ) : (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: '#4ade80',
                    background: '#0d2a1c',
                    border: '1px solid #16a34a',
                    padding: '1px 6px',
                    borderRadius: 6,
                    letterSpacing: 0.5,
                  }}
                >
                  SEEN
                </span>
              )}
              <span style={{ color: t.type === 'skipped' ? '#f59e0b' : '#94a3b8' }}>
                Token{' '}
                <strong style={{ color: t.type === 'skipped' ? '#fbbf24' : '#60a5fa' }}>
                  #{t.token}
                </strong>
              </span>
            </div>
            <span style={{ color: '#475569' }}>{timeAgo(t.time)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
