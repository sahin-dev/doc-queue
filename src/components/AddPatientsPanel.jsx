import { useState } from 'react'
import { inp, btnStyle } from '../styles/sharedStyles'

// ─── AddPatientsPanel ─────────────────────────────────────────────────────────

/**
 * Collapsible panel for adding extra patients to a running queue.
 *
 * @param {{
 *   totalPatients: number,
 *   onAdd: (count: number) => void,
 * }} props
 */
export default function AddPatientsPanel({ totalPatients, onAdd }) {
  const [open, setOpen]       = useState(false)
  const [addCount, setAddCount] = useState('1')

  function handleAdd() {
    const n = parseInt(addCount, 10)
    if (!n || n < 1 || n > 50) return
    onAdd(n)
    setOpen(false)
    setAddCount('1')
  }

  function adjust(delta) {
    setAddCount((c) => String(Math.min(50, Math.max(1, (parseInt(c, 10) || 1) + delta))))
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          ...btnStyle('secondary'),
          border: '1px dashed #334155',
          color: '#38bdf8',
          background: 'transparent',
        }}
      >
        ➕ Add Patient(s) to Queue
      </button>
    )
  }

  const preview = parseInt(addCount, 10) || 1

  return (
    <div
      style={{
        padding: '18px',
        borderRadius: 14,
        background: '#0a1628',
        border: '1px solid #1d4ed8',
        boxShadow: '0 0 20px #1d4ed820',
      }}
    >
      <p style={{ color: '#93c5fd', fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
        ➕ Add patients to the queue
      </p>
      <p style={{ color: '#475569', fontSize: 12, marginBottom: 14 }}>
        Currently{' '}
        <strong style={{ color: '#60a5fa' }}>{totalPatients}</strong> tokens total. New
        patients will be assigned tokens{' '}
        <strong style={{ color: '#38bdf8' }}>
          #{totalPatients + 1}
          {preview > 1 ? ` – #${totalPatients + preview}` : ''}
        </strong>
        .
      </p>

      {/* Stepper row */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            background: '#0f172a',
            borderRadius: 10,
            border: '1px solid #334155',
            overflow: 'hidden',
          }}
        >
          <button
            onClick={() => adjust(-1)}
            style={{
              background: 'none',
              border: 'none',
              borderRight: '1px solid #334155',
              color: '#60a5fa',
              fontSize: 18,
              width: 40,
              height: 44,
              cursor: 'pointer',
              fontWeight: 700,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={50}
            value={addCount}
            onChange={(e) => setAddCount(e.target.value)}
            style={{
              width: 56,
              textAlign: 'center',
              border: 'none',
              borderRadius: 0,
              padding: '10px 4px',
              background: 'transparent',
              fontSize: 17,
              fontWeight: 700,
              color: '#f1f5f9',
              outline: 'none',
              fontFamily: "'DM Mono', monospace",
            }}
          />
          <button
            onClick={() => adjust(1)}
            style={{
              background: 'none',
              border: 'none',
              borderLeft: '1px solid #334155',
              color: '#60a5fa',
              fontSize: 18,
              width: 40,
              height: 44,
              cursor: 'pointer',
              fontWeight: 700,
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
          >
            +
          </button>
        </div>

        <span style={{ color: '#94a3b8', fontSize: 13, fontWeight: 500 }}>
          patient{preview !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleAdd}
          style={{
            ...btnStyle('primary'),
            marginTop: 0,
            flex: 1,
            padding: '11px 16px',
            fontSize: 13,
          }}
        >
          ✓ Confirm Add
        </button>
        <button
          onClick={() => { setOpen(false); setAddCount('1') }}
          style={{
            ...btnStyle('ghost'),
            marginTop: 0,
            padding: '11px 16px',
            fontSize: 13,
            width: 'auto',
            flexShrink: 0,
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
