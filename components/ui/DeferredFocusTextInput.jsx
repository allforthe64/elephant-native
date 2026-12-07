import React, { useEffect, useRef } from 'react'
import { TextInput } from 'react-native'

/**
 * TextInput that only mounts (as focusable) when `ready` is true.
 * Mount after Modal.onShow so Android's Modal window already has focus —
 * otherwise autoFocus/focus() can select the field without opening the IME.
 *
 * While waiting, renders a non-editable lookalike so layout doesn't jump.
 */
const DeferredFocusTextInput = React.forwardRef(({
  ready = false,
  style,
  placeholder,
  placeholderTextColor,
  value,
  multiline,
  numberOfLines,
  autoFocus: _ignoredAutoFocus,
  ...rest
}, forwardedRef) => {
  const localRef = useRef(null)

  const setRefs = (node) => {
    localRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) forwardedRef.current = node
  }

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
})

DeferredFocusTextInput.displayName = 'DeferredFocusTextInput'

export default DeferredFocusTextInput
