import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebaseConfig'

/**
 * Persist that the user never wants the mobile tutorial auto-shown again.
 * Only writes hasWatchedMobileTutorial; never touches web tutorial flags.
 */
export async function markMobileTutorialWatched(uid) {
  const userRef = doc(db, 'users', uid)
  await updateDoc(userRef, { hasWatchedMobileTutorial: true })
}
