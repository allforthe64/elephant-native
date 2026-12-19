import { useEffect } from 'react'
import { Linking, Platform } from 'react-native'
import { useCameraPermissions } from 'expo-camera'
import { Audio } from 'expo-av'
import * as MediaLibrary from 'expo-media-library'
import { ensureMicrophonePermission, ensurePermission } from '../utils/permissions'

/**
 * Camera permission plus the secondary permissions the camera screen needs.
 * Microphone and media library are requested after the camera is granted, so
 * they never block the live preview. Microphone is requested first and on its
 * own so a media-library prompt cannot skip it. On unmount the shared audio
 * session is released so AudioRecorder can reclaim the mic.
 */
export function useCameraSetup() {
  const [permission, requestPermission] = useCameraPermissions()

  useEffect(() => {
    if (!permission?.granted) return
    ;(async () => {
      try {
        // Let the camera-permission dialog fully dismiss before asking for mic.
        if (Platform.OS === 'android') {
          await new Promise((resolve) => setTimeout(resolve, 350))
        }
        await ensureMicrophonePermission()
      } catch (err) {
        console.warn('Microphone permission error:', err)
      }
      try {
        await ensurePermission(
          () => MediaLibrary.getPermissionsAsync(true),
          () => MediaLibrary.requestPermissionsAsync(true)
        )
      } catch (err) {
        console.warn('Media library permission error:', err)
      }
    })()
  }, [permission?.granted])

  useEffect(() => () => {
    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
    }).catch(() => {})
  }, [])

  const grantPermission = async () => {
    try {
      const result = await requestPermission()
      if (result?.granted) return
      if (result && result.canAskAgain === false) await Linking.openSettings()
    } catch (err) {
      console.warn('Camera permission request failed:', err)
      alert(err?.message || String(err))
    }
  }

  return { permission, grantPermission }
}
