import { formatDuration } from '../utils/helpers'

// ─── QueueProgress ────────────────────────────────────────────────────────────

/**
 * Shows a labelled progress bar plus avg-time stat.
 *
 * @param {{
 *   current:  number,
 *   total:    number,
 *   avgMs:    number|null,
 * }} props
 */
export default function QueueProgress({ current, total, avgMs }) {
  const pct = total > 0 ? (current / total) * 100 : 0

  return (
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ color: '#94a3b8', fontSize: 12 }}>Progress</span>
        <span style={{ color: '#94a3b8', fontSize: 12 }}>
          {current} / {total}
        </span>
      </div>

      {/* Bar */}
      <div
        style={{
          height: 8,
          borderRadius: 4,
          background: '#1e293b',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: 4,
            background: 'linear-gradient(90deg, #3b82f6, #0ea5e9)',
            width: `${pct}%`,
            transition: 'width 0.5s ease',
          }}
        />
      </div>

      {avgMs && (
        <p style={{ color: '#64748b', fontSize: 12, marginTop: 6 }}>
          ⏱ Avg per patient:{' '}
          <strong style={{ color: '#38bdf8' }}>{formatDuration(avgMs)}</strong>
        </p>
      )}
    </div>
  )
}
