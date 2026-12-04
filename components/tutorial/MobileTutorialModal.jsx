import React, { useEffect, useRef } from 'react'
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native'
import { Video } from 'expo-av'
import YellowButton from '../ui/YellowButton'
import { Brand } from '../../constants/layout'

const TUTORIAL_VIDEO = require('../../assets/tutorial/My_Elephant_App_Tutorial.mp4')

const MobileTutorialModal = ({ visible, saving, onClose, onDoNotShowAgain, onCompleted }) => {
  const videoRef = useRef(null)
  const completedRef = useRef(false)

  useEffect(() => {
    if (!visible) {
      completedRef.current = false
      videoRef.current?.stopAsync?.().catch(() => {})
    }
  }, [visible])

  if (!visible) return null

  const handleStatus = (status) => {
    if (!status?.isLoaded) return
    if (status.didJustFinish && !completedRef.current && !saving) {
      completedRef.current = true
      onCompleted?.()
    }
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Welcome to My Elephant</Text>
          <Text style={styles.body}>
            Watch the short tutorial to learn files, camera, scanner, and notes.
          </Text>

          <Video
            ref={videoRef}
            style={styles.video}
            source={TUTORIAL_VIDEO}
            useNativeControls
            resizeMode="contain"
            shouldPlay={!saving}
            isLooping={false}
            onPlaybackStatusUpdate={handleStatus}
            onError={(err) => console.warn('Tutorial video error:', err)}
          />

          {saving ? (
            <View style={styles.savingRow}>
              <ActivityIndicator color={Brand.purple} />
              <Text style={styles.savingText}>Saving preference...</Text>
            </View>
          ) : (
            <View style={styles.actions}>
              <YellowButton size="md" label="Do not show again" onPress={onDoNotShowAgain} />
              <YellowButton size="md" label="Close" onPress={onClose} />
            </View>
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
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 18,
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
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#111',
    borderRadius: 10,
    marginBottom: 14,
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
