// ─── Ticker ───────────────────────────────────────────────────────────────────

/**
 * Large glowing number display for the current token.
 *
 * @param {{ value: number|null }} props
 */
export default function Ticker({ value }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 72,
        height: 72,
        borderRadius: 16,
        background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2040 100%)',
        border: '2px solid #3b82f6',
        boxShadow: '0 0 24px #3b82f640',
        fontSize: 32,
        fontWeight: 900,
        color: '#60a5fa',
        fontFamily: "'DM Mono', monospace",
        letterSpacing: -1,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <span style={{ position: 'relative', zIndex: 1 }}>{value ?? '—'}</span>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 0%, #3b82f620 0%, transparent 70%)',
        }}
      />
    </div>
  )
}
