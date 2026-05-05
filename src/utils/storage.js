// ─── Persistent Storage Helpers ──────────────────────────────────────────────
// Uses window.storage (Claude artifact shared storage) when available,
// falls back to localStorage for standard Vite dev / production builds.

const STORAGE_KEY = 'docqueue_chambers'

function isClaudeEnv() {
  return typeof window !== 'undefined' && typeof window.storage !== 'undefined'
}

/**
 * Load all chambers from persistent storage.
 * @returns {Promise<Record<string, object>>}
 */
export async function loadChambers() {
  try {
    if (isClaudeEnv()) {
      const r = await window.storage.get(STORAGE_KEY, true)
      return r ? JSON.parse(r.value) : {}
    } else {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : {}
    }
  } catch {
    return {}
  }
}

/**
 * Persist all chambers to storage.
 * @param {Record<string, object>} chambers
 */
export async function saveChambers(chambers) {
  try {
    const serialised = JSON.stringify(chambers)
    if (isClaudeEnv()) {
      await window.storage.set(STORAGE_KEY, serialised, true)
    } else {
      localStorage.setItem(STORAGE_KEY, serialised)
    }
  } catch (e) {
    console.error('Storage error', e)
  }
}
