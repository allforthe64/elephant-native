import { useCallback, useEffect, useRef } from 'react'
import { InteractionManager, Platform } from 'react-native'

/**
 * Focus a TextInput when `shouldFocus` becomes true.
 * autoFocus alone often no-ops inside Modals / pageSheets — especially on Android.
 *
 * Returns a ref for the TextInput. Also exposes `ref.focusNow()` for Modal `onShow`
 * (call that once the sheet is actually on screen).
 */
export function useAutoFocusOn(shouldFocus, delayMs = 250) {
  const ref = useRef(null)
  const shouldFocusRef = useRef(shouldFocus)
  shouldFocusRef.current = shouldFocus
  const timersRef = useRef([])

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const schedule = (fn, ms) => {
    const id = setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }

  const focusNow = useCallback(() => {
    clearTimers()
    let attempts = 0
    const maxAttempts = Platform.OS === 'android' ? 30 : 18

    const tick = () => {
      const node = ref.current
      if (node?.focus) {
        try {
          node.focus()
        } catch (_) { /* ignore */ }
      }
      attempts += 1
      if (attempts < maxAttempts) {
        // Wait for Modal mount early, then keep nudging Android's soft keyboard
        schedule(tick, attempts < 8 ? 50 : 120)
      }
    }

    tick()
    schedule(tick, delayMs)
    const interaction = InteractionManager.runAfterInteractions(() => {
      schedule(tick, 16)
      schedule(tick, 80)
    })

    return () => {
      clearTimers()
      interaction?.cancel?.()
    }
  }, [delayMs])

  useEffect(() => {
    if (!shouldFocus) {
      clearTimers()
      return
    }
    return focusNow()
  }, [shouldFocus, focusNow])

  // Modal onShow / onLayout can call this after the sheet is visible
  ref.focusNow = focusNow
  return ref
}
