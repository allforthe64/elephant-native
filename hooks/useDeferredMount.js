import { useEffect, useState } from 'react'

/**
 * Delays mounting by one paint (or `delayMs`) so a TextInput can appear
 * after its parent Modal / sheet step is already visible.
 * Use when swapping an autofocused form into an already-open Modal.
 */
export function useDeferredMount(active = true, delayMs = 0) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!active) {
      setReady(false)
      return
    }
    setReady(false)
    const id = setTimeout(() => setReady(true), delayMs)
    return () => clearTimeout(id)
  }, [active, delayMs])

  return ready
}
