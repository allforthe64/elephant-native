import { useEffect } from 'react'
import { Linking } from 'react-native'
import { Camera, useCameraPermissions } from 'expo-camera'
import { Audio } from 'expo-av'
import * as MediaLibrary from 'expo-media-library'
import { ensurePermission } from '../utils/permissions'

const microphoneGranted = (result) =>
  result?.granted === true || result?.status === 'granted'

let microphoneRequest = null

/**
 * Android camera recording rejects immediately unless RECORD_AUDIO is already
 * granted. Request through expo-camera so the same module that checks the
 * permission is the one that asks for it.
 */
export async function ensureMicrophoneGranted() {
  if (!microphoneRequest) {
    microphoneRequest = ensurePermission(
      () => Camera.getMicrophonePermissionsAsync(),
      () => Camera.requestMicrophonePermissionsAsync()
    ).finally(() => {
      microphoneRequest = null
    })
  }
  const result = await microphoneRequest
  return microphoneGranted(result)
}

/**
 * Camera permission plus the secondary permissions the camera screen needs.
 * Microphone and media library are requested after the camera is granted, so
 * they never block the live preview. Requests are independent so a media-library
 * prompt cannot skip the microphone. On unmount the shared audio session is
 * released so AudioRecorder can reclaim the mic.
 */
export function useCameraSetup() {
  const [permission, requestPermission] = useCameraPermissions()

  useEffect(() => {
    if (!permission?.granted) return
    ;(async () => {
      try {
        await ensureMicrophoneGranted()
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
