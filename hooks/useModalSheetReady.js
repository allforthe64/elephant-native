import { useCallback, useEffect, useState } from 'react'

/**
 * Tracks when a Modal's window is actually on screen.
 * Pair with DeferredFocusTextInput: only mount the input after `sheetReady`
 * so Android can open the keyboard (focus before the Modal window is ready
 * focuses the field without showing the IME).
 *
 * @param {boolean} open - whether the Modal is currently mounted / visible
 */
export function useModalSheetReady(open) {
  const [sheetReady, setSheetReady] = useState(false)

  useEffect(() => {
    if (!open) setSheetReady(false)
  }, [open])

  const onShow = useCallback(() => {
    setSheetReady(true)
  }, [])

  return { sheetReady, onShow, setSheetReady }
}
