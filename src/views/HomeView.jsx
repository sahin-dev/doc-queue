import { btnStyle } from '../styles/sharedStyles'

// ─── HomeView ─────────────────────────────────────────────────────────────────

/**
 * Landing screen with navigation to Doctor or Patient portals.
 *
 * @param {{ onNav: (view: string) => void }} props
 */
export default function HomeView({ onNav }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 24px 40px' }}>
      {/* Logo */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 24,
          background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px',
          fontSize: 36,
          boxShadow: '0 8px 32px #1d4ed840',
        }}
      >
        🏥
      </div>

      <h1
        style={{
          fontSize: 36,
          fontWeight: 900,
          color: '#f1f5f9',
          fontFamily: "'Playfair Display', Georgia, serif",
          marginBottom: 8,
          letterSpacing: -1,
        }}
      >
        DocQueue
      </h1>
      <p
        style={{
          color: '#64748b',
          fontSize: 15,
          marginBottom: 48,
          maxWidth: 360,
          margin: '0 auto 48px',
        }}
      >
        Smart patient queue management for modern medical chambers
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 320, margin: '0 auto' }}>
        <button onClick={() => onNav('doctor')} style={btnStyle('primary')}>
          <span style={{ fontSize: 20 }}>👨‍⚕️</span> Doctor / Assistant Portal
        </button>
        <button onClick={() => onNav('patient')} style={btnStyle('secondary')}>
          <span style={{ fontSize: 20 }}>🔍</span> Search a Chamber
        </button>
      </div>

      <p style={{ color: '#334155', fontSize: 12, marginTop: 48 }}>
        Data shared in real-time across all users
      </p>
    </div>
  )
}
