// ─── Shared Inline-Style Constants & Factories ───────────────────────────────
// Used across multiple components for consistency.

export const headingStyle = {
  fontSize: 26,
  fontWeight: 900,
  color: '#f1f5f9',
  fontFamily: "'Playfair Display', Georgia, serif",
  marginBottom: 20,
  letterSpacing: -0.5,
}

export const subhead = {
  fontSize: 13,
  fontWeight: 700,
  color: '#64748b',
  textTransform: 'uppercase',
  letterSpacing: 1,
  marginBottom: 12,
}

export const card = {
  background: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: 16,
  padding: '20px',
  marginBottom: 16,
}

export const inp = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  background: '#0f172a',
  border: '1px solid #334155',
  borderRadius: 10,
  color: '#e2e8f0',
  fontSize: 14,
  padding: '11px 14px',
  marginBottom: 10,
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.2s',
}

export const backBtn = {
  background: 'none',
  border: 'none',
  color: '#64748b',
  cursor: 'pointer',
  fontSize: 13,
  padding: 0,
  marginBottom: 16,
  display: 'flex',
  alignItems: 'center',
  gap: 4,
}

/**
 * Returns an inline style object for buttons based on a named variant.
 * @param {'primary'|'secondary'|'ghost'|'danger'|'green'} type
 * @returns {object}
 */
export function btnStyle(type) {
  const base = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: '13px 20px',
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    border: 'none',
    marginTop: 6,
    transition: 'opacity 0.15s, transform 0.1s',
    fontFamily: 'inherit',
    letterSpacing: 0.2,
  }
  const variants = {
    primary:   { background: 'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)', color: '#fff' },
    secondary: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
    ghost:     { background: 'none', color: '#64748b', border: '1px solid #1e293b' },
    danger:    { background: '#7f1d1d', color: '#fca5a5' },
    green:     { background: '#14532d', color: '#86efac' },
  }
  return { ...base, ...(variants[type] ?? variants.secondary) }
}
