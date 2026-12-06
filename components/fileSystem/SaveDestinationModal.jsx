import React, { useEffect, useState } from 'react'
import { Modal } from 'react-native'
import DestinationPicker from './DestinationPicker'
import SaveDestinationActions from './SaveDestinationActions'
import { useAutoFocusOn } from '../../hooks/useAutoFocusOn'

/**
 * "Save To..." sheet driven by useSaveDestination().
 * Pass `nameHeading` to show a naming step (custom name or timestamp) first.
 */
const SaveDestinationModal = ({ save, title, nameHeading, onSaveStaging, onConfirm }) => {
  const [sheetReady, setSheetReady] = useState(false)
  const naming = !!nameHeading && !save.nameGiven
  const nameRef = useAutoFocusOn(naming && sheetReady, 200)

  useEffect(() => {
    if (!save.preAdd) setSheetReady(false)
  }, [save.preAdd])

  // Add-folder swaps in after the sheet is already open — nudge focus again
  useEffect(() => {
    if (sheetReady && save.addFolderForm) {
      save.addFolderInputRef.focusNow?.()
    }
  }, [sheetReady, save.addFolderForm, save.addFolderInputRef])

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={save.close}
      onShow={() => {
        setSheetReady(true)
        if (naming) nameRef.focusNow?.()
        else if (save.addFolderForm) save.addFolderInputRef.focusNow?.()
      }}
    >
      <DestinationPicker
        save={save}
        title={title}
        nameHeading={nameHeading}
        nameRef={nameRef}
        footer={
          <SaveDestinationActions
            onAddFolder={() => {
              save.setAddFolderForm(true)
              setTimeout(() => save.addFolderInputRef.focusNow?.(), 50)
            }}
            onSaveStaging={onSaveStaging}
            onConfirmMove={onConfirm}
            confirmDisabled={!save.canConfirm}
          />
        }
      />
    </Modal>
  )
}

export default SaveDestinationModal
