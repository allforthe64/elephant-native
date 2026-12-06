import { useEffect, useRef } from 'react'
import { InteractionManager } from 'react-native'

/**
 * Focus a TextInput when `shouldFocus` becomes true.
 * autoFocus alone often no-ops inside an already-open pageSheet modal
 * (add-folder forms swap in after the save/move dialog is showing).
 * Retries after layout so the caret actually lands.
 */
export function useAutoFocusOn(shouldFocus, delayMs = 250) {
  const ref = useRef(null)
  const shouldFocusRef = useRef(shouldFocus)
  shouldFocusRef.current = shouldFocus

  const focusInput = () => {
    if (!shouldFocusRef.current) return
    ref.current?.focus?.()
  }

  useEffect(() => {
    if (!shouldFocus) return

    const ids = [50, 150, delayMs, delayMs + 300, delayMs + 650].map((d) =>
      setTimeout(focusInput, d)
    )
    let afterInteractionsId
    const interaction = InteractionManager.runAfterInteractions(() => {
      focusInput()
      afterInteractionsId = setTimeout(focusInput, 80)
    })

    return () => {
      ids.forEach(clearTimeout)
      if (afterInteractionsId) clearTimeout(afterInteractionsId)
      interaction.cancel?.()
    }
  }, [shouldFocus, delayMs])

  return ref
}
