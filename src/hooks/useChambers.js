import { useState, useEffect } from 'react'
import { loadChambers, saveChambers } from '../utils/storage'

/**
 * Central hook that owns the chambers state and exposes
 * a persist-on-write setter.
 *
 * @returns {{
 *   chambers: Record<string, object>,
 *   setChambers: (updater: Record<string, object> | ((prev: Record<string, object>) => Record<string, object>)) => Promise<void>,
 *   loaded: boolean,
 * }}
 */
export function useChambers() {
  const [chambers, _setChambers] = useState({})
  const [loaded, setLoaded]      = useState(false)

  // Boot: load from storage once
  useEffect(() => {
    loadChambers().then((c) => {
      _setChambers(c)
      setLoaded(true)
    })
  }, [])

  /**
   * Update state AND immediately persist to storage.
   * Accepts either a plain object or a functional updater.
   */
  async function setChambers(updater) {
    _setChambers((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      // Fire-and-forget save; errors are logged inside saveChambers
      saveChambers(next)
      return next
    })
  }

  return { chambers, setChambers, loaded }
}
