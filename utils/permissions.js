import { PermissionsAndroid, Platform } from 'react-native'
import { Audio } from 'expo-av'

/**
 * Only ask the OS when a permission isn't granted yet.
 *
 * On recent Android versions, re-requesting an already-granted permission returns
 * without pausing the activity, and React Native only delivers permission results
 * on resume. The request never settles, and every later expo permission request
 * queues behind it until the app is killed.
 */
export async function ensurePermission(getAsync, requestAsync) {
  try {
    const current = await getAsync()
    if (current?.granted || current?.canAskAgain === false) return current
  } catch (_) { /* fall through to a real request */ }
  return requestAsync()
}

export async function ensureAndroidPermission(permission) {
  if (await PermissionsAndroid.check(permission)) return true
  const result = await PermissionsAndroid.request(permission)
  return result === PermissionsAndroid.RESULTS.GRANTED
}

let microphoneRequest = null

/**
 * RECORD_AUDIO on Android. Expo's getPermissions can report canAskAgain=false
 * after a request that never actually showed the system dialog, which made
 * ensurePermission skip the prompt for both Camera and Audio Recorder.
 */
export async function ensureMicrophonePermission() {
  if (!microphoneRequest) {
    microphoneRequest = (async () => {
      if (Platform.OS === 'android') {
        return ensureAndroidPermission(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO)
      }
      const result = await ensurePermission(
        Audio.getPermissionsAsync,
        Audio.requestPermissionsAsync
      )
      return result?.granted === true || result?.status === 'granted'
    })().finally(() => {
      microphoneRequest = null
    })
  }
  return microphoneRequest
}
