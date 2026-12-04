import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { markMobileTutorialWatched } from '../firebase/tutorial'

let sessionDismissedTutorial = false

const STATES = {
  BOOTSTRAP: 'BOOTSTRAP',
  VISIBLE: 'VISIBLE',
  HIDDEN_SESSION: 'HIDDEN_SESSION',
  HIDDEN_PERMANENT: 'HIDDEN_PERMANENT',
  PERSISTING_WATCHED: 'PERSISTING_WATCHED',
}

/**
 * Mobile tutorial state machine described in product spec.
 */
export function useMobileTutorialFlow({ uid, userDoc, enabled = true }) {
  const [state, setState] = useState(STATES.BOOTSTRAP)
  const [watchError, setWatchError] = useState(null)
  const inFlightRef = useRef(false)
  const watchedRef = useRef(false)

  const watched = userDoc?.hasWatchedMobileTutorial === true
  watchedRef.current = watched

  const evaluateVisibility = useCallback(() => {
    if (!enabled || !uid || !userDoc) {
      setState(STATES.BOOTSTRAP)
      return
    }
    if (watched) {
      setState(STATES.HIDDEN_PERMANENT)
      return
    }
    if (sessionDismissedTutorial) {
      setState(STATES.HIDDEN_SESSION)
      return
    }
    setState(STATES.VISIBLE)
  }, [enabled, uid, userDoc, watched])

  useEffect(() => {
    evaluateVisibility()
  }, [evaluateVisibility])

  const close = useCallback(() => {
    sessionDismissedTutorial = true
    setState(STATES.HIDDEN_SESSION)
  }, [])

  const persistWatchedTrue = useCallback(async (reason) => {
    if (!enabled || !uid || !userDoc) return
    if (inFlightRef.current || watchedRef.current) {
      if (watchedRef.current) setState(STATES.HIDDEN_PERMANENT)
      return
    }

    inFlightRef.current = true
    setWatchError(null)
    setState(STATES.PERSISTING_WATCHED)

    try {
      await markMobileTutorialWatched(uid)
      setState(STATES.HIDDEN_PERMANENT)
    } catch (err) {
      sessionDismissedTutorial = true
      setWatchError(err)
      console.warn('tutorial persist failed:', reason, err?.message || err)
      setState(STATES.HIDDEN_SESSION)
    } finally {
      inFlightRef.current = false
    }
  }, [enabled, uid, userDoc])

  const doNotShowAgain = useCallback(() => persistWatchedTrue('opt_out'), [persistWatchedTrue])
  const completed = useCallback(() => persistWatchedTrue('completed'), [persistWatchedTrue])

  return useMemo(() => ({
    state,
    visible: state === STATES.VISIBLE || state === STATES.PERSISTING_WATCHED,
    isPersisting: state === STATES.PERSISTING_WATCHED,
    close,
    doNotShowAgain,
    completed,
    watchError,
  }), [state, close, doNotShowAgain, completed, watchError])
}

