import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import { Video } from 'expo-av'
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import {
  faCompress,
  faExpand,
  faPause,
  faPlay,
} from '@fortawesome/free-solid-svg-icons'
import YellowButton from '../ui/YellowButton'
import { Brand } from '../../constants/layout'
import { getMobileTutorialVideoUrl } from '../../firebase/tutorial'

const CONTROLS_IDLE_MS = 3200

const MobileTutorialModal = ({ visible, saving, onClose, onDoNotShowAgain, onCompleted }) => {
  const { height: windowHeight } = useWindowDimensions()
  const videoRef = useRef(null)
  const completedRef = useRef(false)
  const hideTimerRef = useRef(null)

  const [expanded, setExpanded] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [videoUri, setVideoUri] = useState(null)
  const [videoError, setVideoError] = useState(null)
  const [loadingVideo, setLoadingVideo] = useState(false)

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const scheduleHideControls = useCallback(() => {
    clearHideTimer()
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false)
    }, CONTROLS_IDLE_MS)
  }, [clearHideTimer])

  const showControls = useCallback(() => {
    setControlsVisible(true)
    scheduleHideControls()
  }, [scheduleHideControls])

  const resetPlayerUi = useCallback(() => {
    completedRef.current = false
    setExpanded(false)
    setControlsVisible(true)
    setPlaying(false)
    clearHideTimer()
    videoRef.current?.stopAsync?.().catch(() => {})
  }, [clearHideTimer])

  useEffect(() => {
    if (!visible) {
      resetPlayerUi()
      setVideoUri(null)
      setVideoError(null)
      setLoadingVideo(false)
    }
    return clearHideTimer
  }, [visible, resetPlayerUi, clearHideTimer])

  useEffect(() => {
    if (!visible) return
    let cancelled = false
    setLoadingVideo(true)
    setVideoError(null)
    ;(async () => {
      try {
        const url = await getMobileTutorialVideoUrl()
        if (!cancelled) setVideoUri(url)
      } catch (err) {
        console.warn('Tutorial video URL failed:', err?.message || err)
        if (!cancelled) {
          setVideoUri(null)
          setVideoError(err?.message || 'Could not load tutorial video')
        }
      } finally {
        if (!cancelled) setLoadingVideo(false)
      }
    })()
    return () => { cancelled = true }
  }, [visible])

  useEffect(() => {
    if (!visible || saving) return
    if (controlsVisible && playing) scheduleHideControls()
    else clearHideTimer()
  }, [visible, saving, controlsVisible, playing, scheduleHideControls, clearHideTimer])

  if (!visible) return null

  const handleStatus = (status) => {
    if (!status?.isLoaded) return
    setPlaying(!!status.isPlaying)
    if (status.didJustFinish && !completedRef.current && !saving) {
      completedRef.current = true
      setPlaying(false)
      setControlsVisible(true)
      onCompleted?.()
    }
  }

  const onVideoPress = () => {
    // Tap only dismisses controls when they are already open.
    // When hidden, tap brings them back so the user can still expand/exit/pause.
    if (controlsVisible) {
      clearHideTimer()
      setControlsVisible(false)
      return
    }
    showControls()
  }

  const togglePlay = async () => {
    showControls()
    try {
      if (playing) await videoRef.current?.pauseAsync?.()
      else await videoRef.current?.playAsync?.()
    } catch (err) {
      console.warn('Tutorial play/pause failed:', err?.message || err)
    }
  }

  const toggleExpanded = () => {
    showControls()
    setExpanded((prev) => !prev)
  }

  const cardStyle = [
    styles.card,
    expanded
      ? [styles.cardExpanded, { minHeight: Math.round(windowHeight * 0.92) }]
      : [styles.cardCompact, { minHeight: Math.round(windowHeight * 0.78) }],
  ]

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, expanded && styles.backdropExpanded]}>
        <View style={cardStyle}>
          {!expanded && (
            <>
              <Text style={styles.title}>Welcome to My Elephant</Text>
              <Text style={styles.body}>
                Watch the short tutorial to learn files, camera, scanner, and notes.
              </Text>
            </>
          )}

          <View style={[styles.playerShell, expanded && styles.playerShellExpanded]}>
            {loadingVideo ? (
              <View style={styles.videoStatus}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.videoStatusText}>Loading tutorial...</Text>
              </View>
            ) : videoError ? (
              <View style={styles.videoStatus}>
                <Text style={styles.videoStatusText}>{videoError}</Text>
              </View>
            ) : videoUri ? (
              <Pressable style={styles.videoHitArea} onPress={onVideoPress}>
                <Video
                  ref={videoRef}
                  style={styles.video}
                  source={{ uri: videoUri }}
                  useNativeControls={false}
                  resizeMode="contain"
                  shouldPlay={!saving && visible}
                  isLooping={false}
                  onPlaybackStatusUpdate={handleStatus}
                  onError={(err) => console.warn('Tutorial video error:', err)}
                />
              </Pressable>
            ) : null}

            {controlsVisible && videoUri && !loadingVideo && !videoError && (
              <View style={styles.controlsOverlay} pointerEvents="box-none">
                <Pressable
                  accessibilityLabel={playing ? 'Pause tutorial' : 'Play tutorial'}
                  onPress={togglePlay}
                  style={styles.controlButton}
                >
                  <FontAwesomeIcon icon={playing ? faPause : faPlay} color="#fff" size={22} />
                </Pressable>

                <Pressable
                  accessibilityLabel={expanded ? 'Exit expanded video' : 'Expand video'}
                  onPress={toggleExpanded}
                  style={styles.controlButton}
                >
                  <FontAwesomeIcon icon={expanded ? faCompress : faExpand} color="#fff" size={20} />
                </Pressable>
              </View>
            )}
          </View>

          {!expanded && (
            saving ? (
              <View style={styles.savingRow}>
                <ActivityIndicator color={Brand.purple} />
                <Text style={styles.savingText}>Saving preference...</Text>
              </View>
            ) : (
              <View style={styles.actions}>
                <YellowButton size="md" label="Do not show again" onPress={onDoNotShowAgain} />
                <YellowButton size="md" label="Close" onPress={onClose} />
              </View>
            )
          )}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  backdropExpanded: {
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  cardCompact: {
    justifyContent: 'flex-start',
  },
  cardExpanded: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Brand.purple,
    marginBottom: 8,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    color: Brand.purple,
    textAlign: 'center',
    marginBottom: 12,
  },
  playerShell: {
    width: '100%',
    flex: 1,
    minHeight: 220,
    backgroundColor: '#111',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 14,
  },
  playerShellExpanded: {
    minHeight: 320,
    marginBottom: 0,
  },
  videoHitArea: {
    flex: 1,
    width: '100%',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoStatus: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  videoStatusText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 14,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    gap: 10,
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  savingText: {
    marginLeft: 10,
    color: Brand.purple,
    fontWeight: '600',
  },
})

export default MobileTutorialModal
