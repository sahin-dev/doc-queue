// ─── Badge ────────────────────────────────────────────────────────────────────

const COLOR_MAP = {
  green: { background: '#0d4a2c', color: '#4ade80', border: '1px solid #16a34a' },
  red:   { background: '#4a0d0d', color: '#f87171', border: '1px solid #dc2626' },
  blue:  { background: '#0d2a4a', color: '#60a5fa', border: '1px solid #2563eb' },
  amber: { background: '#4a3a0d', color: '#fbbf24', border: '1px solid #d97706' },
  gray:  { background: '#1e293b', color: '#94a3b8', border: '1px solid #334155' },
}

/**
 * Small coloured pill badge.
 *
 * @param {{ children: React.ReactNode, color: 'green'|'red'|'blue'|'amber'|'gray' }} props
 */
export default function Badge({ children, color = 'gray' }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 10px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 1,
        textTransform: 'uppercase',
        ...(COLOR_MAP[color] ?? COLOR_MAP.gray),
      }}
    >
      {children}
    </span>
  )
}
