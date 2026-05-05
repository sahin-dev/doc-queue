// ─── Navbar ───────────────────────────────────────────────────────────────────

export default function Navbar() {
  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: '#02081799',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid #1e293b',
        display: 'flex',
        alignItems: 'center',
        padding: '12px 20px',
        gap: 10,
      }}
    >
      <span style={{ fontSize: 20 }}>🏥</span>
      <span
        style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 900,
          fontSize: 18,
          color: '#f1f5f9',
          letterSpacing: -0.5,
        }}
      >
        DocQueue
      </span>
      <span
        style={{
          marginLeft: 'auto',
          fontSize: 10,
          color: '#334155',
          fontFamily: "'DM Mono', monospace",
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}
      >
        Patient Queue System
      </span>
    </nav>
  )
}
