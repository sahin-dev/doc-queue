/**
 * Generate a short random alphanumeric ID (7 chars, uppercase).
 * @returns {string}
 */
export function genId() {
  return Math.random().toString(36).slice(2, 9).toUpperCase()
}

/**
 * Human-readable relative timestamp (e.g. "3m ago").
 * @param {number} ts  Unix timestamp in ms
 * @returns {string}
 */
export function timeAgo(ts) {
  const diff = (Date.now() - ts) / 1000
  if (diff < 60)   return `${Math.floor(diff)}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

/**
 * Format a duration in ms as a human-readable string (e.g. "4m 30s").
 * @param {number|null} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  if (!ms || ms <= 0) return '—'
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  if (m === 0) return `${s}s`
  return `${m}m ${s}s`
}

/**
 * Calculate average time between consecutive token advances (ms).
 * @param {Array<{token: number, time: number}>} tokenTimes
 * @returns {number|null}
 */
export function calcAvgMs(tokenTimes = []) {
  if (tokenTimes.length < 2) return null
  const gaps = []
  for (let i = 1; i < tokenTimes.length; i++) {
    gaps.push(tokenTimes[i].time - tokenTimes[i - 1].time)
  }
  return gaps.reduce((a, b) => a + b, 0) / gaps.length
}
