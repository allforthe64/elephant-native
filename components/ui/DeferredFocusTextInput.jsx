import React, { useEffect, useRef } from 'react'
import { Platform, TextInput } from 'react-native'

/**
 * TextInput that focuses once `ready` is true.
 *
 * Android: mount the real input only after Modal.onShow so the Modal window
 * already has focus — otherwise autoFocus/focus() can select the field without
 * opening the IME. While waiting, renders a non-editable lookalike so layout
 * doesn't jump.
 *
 * iOS: the real input is always mounted and editable. Swapping from a
 * showSoftInputOnFocus={false} placeholder leaves iOS with an empty inputView,
 * so the field can't raise the keyboard. `ready` only triggers the focus.
 */
const DeferredFocusTextInput = React.forwardRef((props, forwardedRef) => (
  Platform.OS === 'android'
    ? <AndroidDeferredInput {...props} forwardedRef={forwardedRef} />
    : <IOSDeferredInput {...props} forwardedRef={forwardedRef} />
))

const useSetRefs = (localRef, forwardedRef) => (node) => {
  localRef.current = node
  if (typeof forwardedRef === 'function') forwardedRef(node)
  else if (forwardedRef) forwardedRef.current = node
}

const AndroidDeferredInput = ({
  ready = false,
  style,
  placeholder,
  placeholderTextColor,
  value,
  multiline,
  numberOfLines,
  autoFocus: _ignoredAutoFocus,
  forwardedRef,
  ...rest
}) => {
  const localRef = useRef(null)
  const setRefs = useSetRefs(localRef, forwardedRef)

  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => localRef.current?.focus?.(), 16)
    return () => clearTimeout(id)
  }, [ready])

  if (!ready) {
    return (
      <TextInput
        editable={false}
        value={value ?? ''}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        multiline={multiline}
        numberOfLines={numberOfLines}
        style={style}
        showSoftInputOnFocus={false}
      />
    )
  }

  return (
    <TextInput
      ref={setRefs}
      {...rest}
      value={value}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor}
      multiline={multiline}
      numberOfLines={numberOfLines}
      style={style}
      autoFocus
      showSoftInputOnFocus
      blurOnSubmit={rest.blurOnSubmit ?? false}
    />
  )
}

const IOSDeferredInput = ({
  ready = false,
  autoFocus: _ignoredAutoFocus,
  forwardedRef,
  ...rest
}) => {
  const localRef = useRef(null)
  const setRefs = useSetRefs(localRef, forwardedRef)

  useEffect(() => {
    if (!ready) return
    const id = setTimeout(() => localRef.current?.focus?.(), 50)
    return () => clearTimeout(id)
  }, [ready])

  return (
    <TextInput
      ref={setRefs}
      {...rest}
      blurOnSubmit={rest.blurOnSubmit ?? false}
    />
  )
}

DeferredFocusTextInput.displayName = 'DeferredFocusTextInput'

export default DeferredFocusTextInput
