import { useEffect, useRef } from 'react'

/**
 * Runs `callback` on an interval while `active` is true.
 * Cleans up automatically on unmount or when `active` changes.
 *
 * @param {() => void | Promise<void>} callback
 * @param {number}  intervalMs   Polling interval in milliseconds
 * @param {boolean} active       Whether polling should be running
 */
export function usePolling(callback, intervalMs, active) {
  const callbackRef = useRef(callback)

  // Keep the ref current so we never need to re-create the interval
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => callbackRef.current(), intervalMs)
    return () => clearInterval(id)
  }, [active, intervalMs])
}
