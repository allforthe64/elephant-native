import { doc, updateDoc } from 'firebase/firestore'
import { getDownloadURL, ref } from 'firebase/storage'
import { db, storage } from '../firebaseConfig'

/** Storage object for the in-app mobile tutorial video (not user-owned). */
export const MOBILE_TUTORIAL_STORAGE_PATH =
  'public/mobile-tutorial/My_Elephant_App_Tutorial.mp4'

/**
 * Persist that the user never wants the mobile tutorial auto-shown again.
 * Only writes hasWatchedMobileTutorial; never touches web tutorial flags.
 */
export async function markMobileTutorialWatched(uid) {
  const userRef = doc(db, 'users', uid)
  await updateDoc(userRef, { hasWatchedMobileTutorial: true })
}

/** HTTPS download URL for the tutorial video in Cloud Storage. */
export async function getMobileTutorialVideoUrl() {
  return getDownloadURL(ref(storage, MOBILE_TUTORIAL_STORAGE_PATH))
}
