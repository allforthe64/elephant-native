import React, { useEffect, useState } from 'react'
import { StyleSheet, ScrollView } from 'react-native'
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight'

/**
 * Keeps modal add/rename forms (input + Save) reachable while the keyboard is open.
 * Wrap the form block only — not the entire destination picker.
 *
 * Do not translateY the form: that pushed headings/inputs off the top of
 * pageSheets and blurred the focused field. Pad the bottom instead so Save
 * can sit above the keyboard, and keep taps working while it is open.
 */
const KeyboardSafeForm = ({ children, style }) => {
  const rawHeight = useKeyboardHeight()
  const [pad, setPad] = useState(0)

  useEffect(() => {
    if (rawHeight > 0) {
      setPad(rawHeight)
      return
    }
    const timeout = setTimeout(() => setPad(0), 200)
    return () => clearTimeout(timeout)
  }, [rawHeight])

  return (
    <ScrollView
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="none"
      automaticallyAdjustKeyboardInsets={false}
      automaticallyAdjustContentInsets={false}
      bounces={false}
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={[
        styles.root,
        pad > 0 && { paddingBottom: pad + 16 },
        style,
      ]}
    >
      {children}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: '100%',
  },
  root: {
    width: '100%',
    alignItems: 'center',
    flexGrow: 0,
  },
})

export default KeyboardSafeForm
