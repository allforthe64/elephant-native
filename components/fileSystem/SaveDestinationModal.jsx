import React from 'react'
import { Modal } from 'react-native'
import DestinationPicker from './DestinationPicker'
import SaveDestinationActions from './SaveDestinationActions'
import { useModalSheetReady } from '../../hooks/useModalSheetReady'

/**
 * "Save To..." sheet driven by useSaveDestination().
 * Pass `nameHeading` to show a naming step (custom name or timestamp) first.
 */
const SaveDestinationModal = ({ save, title, nameHeading, onSaveStaging, onConfirm }) => {
  const { sheetReady, onShow } = useModalSheetReady(!!save.preAdd)

  return (
    <Modal
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={save.close}
      onShow={onShow}
    >
      <DestinationPicker
        save={save}
        title={title}
        nameHeading={nameHeading}
        sheetReady={sheetReady}
        footer={
          <SaveDestinationActions
            onAddFolder={() => save.setAddFolderForm(true)}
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
