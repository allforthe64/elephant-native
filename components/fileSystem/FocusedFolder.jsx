import { StyleSheet, Text, View, Modal, Pressable, TextInput } from 'react-native'
import React, {useEffect, useMemo, useState} from 'react'
import { ScrollView } from 'react-native-gesture-handler'

//fontAwesome imports
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faArrowLeft, faXmark, faFolder, faFloppyDisk } from '@fortawesome/free-solid-svg-icons'

//file system component imports
import Folder from './Folder'
import File from './File'
import FocusedFileComp from './FocusedFileComp'

//safe area context imports
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { tabletStyle, useResponsiveLayout } from '../../hooks/useResponsiveLayout'
import KeyboardSafeForm from '../ui/KeyboardSafeForm'
import YellowButton from '../ui/YellowButton'
import { useAutoFocusOn } from '../../hooks/useAutoFocusOn'
import { useHardwareBack } from '../../hooks/useHardwareBack'
import { sortByName } from '../../utils/sortByName'

const FocusedFolder = ({folder, folders, files, clear, getTargetFolder, addFolder, renameFolder, moveFolder, deleteFolder, deleteFile, renameFile, moveFile}) => {
    const { isTablet, contentFill, modalMaxWidth } = useResponsiveLayout()
    const insets = useSafeAreaInsets()

    const [add, setAdd] = useState(false)
    const [sheetReady, setSheetReady] = useState(false)
    const [newFolderName, setNewFolderName] = useState('')
    const [focusedFileId, setFocusedFileId] = useState(null)
    const folderRef = useAutoFocusOn(add && sheetReady, 200)

    useEffect(() => {
        if (!add) setSheetReady(false)
    }, [add])

    // Read the folder and its contents from the live lists so renames and moves show up immediately.
    const current = folders.find(f => f.id === folder.folder.id) || folder.folder
    const parent = current.nestedUnder === '' ? undefined : folders.find(f => String(f.id) === String(current.nestedUnder))
    const subFolders = useMemo(() => sortByName(folders.filter(f => f.nestedUnder === current.id)), [folders, current.id])
    const folderFiles = useMemo(() => sortByName(files.filter(f => f.flag === current.id)), [files, current.id])
    const focusedFile = focusedFileId ? folderFiles.find(f => f.fileId === focusedFileId) : undefined

    const focusFile = (file) => setFocusedFileId(file ? file.fileId : null)

    //navigate up a level in the folder tree
    const navigateUp = () => {
        if (parent) getTargetFolder(parent)
        else clear(null)
    }

    useHardwareBack(navigateUp, !focusedFile && !add)

  return (
    <View style={[
      styles.root,
      {
        paddingTop: insets.top,
        paddingBottom: Math.max(insets.bottom, 16) + 24,
      },
      isTablet && styles.rootTablet,
    ]}>
        {focusedFile ?
            <FocusedFileComp file={focusedFile} focus={focusFile} deleteFile={deleteFile} renameFileFunction={renameFile} handleFileMove={moveFile} /> 
        :      
                <View style={[styles.body, isTablet && contentFill]}>

                    <View style={styles.buttonContainer}>
                        <Pressable
                            style={({ pressed }) => [styles.backButtonContainer, pressed && { opacity: 0.6 }]}
                            onPress={navigateUp}
                        >
                            <FontAwesomeIcon icon={faArrowLeft} color='#593060' size={30} />
                            <Text style={styles.smallHeader} numberOfLines={2}>Back To {parent ? parent.fileName : 'Home'}</Text>
                        </Pressable>
                        <YellowButton size="xs" icon={faXmark} label="Save and close" style={styles.closeButton} onPress={() => clear(null)} />
                    </View>
                    
                    <View style={styles.title}>
                        <Text style={styles.header}>{current.fileName}</Text>
                    </View>
                    <ScrollView
                      style={styles.listScroll}
                      contentContainerStyle={[
                        styles.listContent,
                        subFolders.length === 0 && folderFiles.length === 0 && styles.listContentEmpty,
                      ]}
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                    >
                            {subFolders.length === 0 && folderFiles.length === 0 ? (
                                <Text style={styles.emptyMessage}>No files/subfolders in this folder</Text>
                            ) : (
                                <>
                                    {subFolders.map((f) => <Folder key={f.id} folder={f} folders={folders} getTargetFolder={getTargetFolder} renameFolder={renameFolder} moveFolder={moveFolder} deleteFolder={deleteFolder}/>)}
                                    {folderFiles.map((file) => <File key={file.fileId} focus={focusFile} file={file} />)}
                                </>
                            )}
                    </ScrollView> 
                    {add ? 
                        <Modal
                          presentationStyle='pageSheet'
                          animationType='slide'
                          onRequestClose={() => {
                            setAdd(false)
                            setSheetReady(false)
                            setNewFolderName('')
                          }}
                          onShow={() => {
                            setSheetReady(true)
                            folderRef.focusNow?.()
                          }}
                        >
                            <View style={tabletStyle(isTablet, {flex: 1, height: '100%', width: '100%', backgroundColor: '#fff'}, {flex: 1, maxWidth: modalMaxWidth, alignSelf: 'center'})}>
                                <View style={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', paddingRight: '5%', paddingTop: '10%',width: '100%'}}>
                                    <Pressable onPress={() => {
                                        setAdd(false)
                                        setSheetReady(false)
                                        setNewFolderName('')
                                    }}>
                                    <FontAwesomeIcon icon={faXmark} color={'#593060'} size={30}/>
                                    </Pressable>
                                </View>
                                <KeyboardSafeForm>
                                <View style={styles.addFolderContainer}>
                                    <Text style={styles.addFolderHeading}>Add new folder:</Text>
                                    <View style={styles.addFolderInputRow}>
                                        <View style={styles.iconHolder}>
                                        <FontAwesomeIcon icon={faFolder} size={22} color='#9F37B0'/>
                                        </View>
                                        <TextInput
                                          placeholder='Enter new name'
                                          placeholderTextColor={'#593060'}
                                          value={newFolderName}
                                          style={styles.addFolderInput}
                                          onChangeText={(e) => setNewFolderName(e)}
                                          ref={folderRef}
                                          autoFocus
                                          showSoftInputOnFocus
                                          blurOnSubmit={false}
                                          onLayout={() => folderRef.focusNow?.()}
                                        />
                                    </View>
                                    <YellowButton
                                        size="md"
                                        icon={faFloppyDisk}
                                        label="Save"
                                        onPress={async () => {
                                            const ok = await addFolder(newFolderName, current.id)
                                            if (ok) {
                                                setNewFolderName('')
                                                setAdd(false)
                                            }
                                        }}
                                    />
                                </View>
                                </KeyboardSafeForm>
                            </View>
                        </Modal>
                    : 
                        <View style={styles.addButtonRow}>
                            <YellowButton
                                size="lg"
                                icon={faFolder}
                                label="Add New Folder"
                                style={isTablet ? {width: '100%', maxWidth: '100%', alignSelf: 'stretch'} : undefined}
                                onPress={() => setAdd(true)}
                            />
                        </View>
                    }
                </View>
        }
    </View>
  )
}

export default FocusedFolder

const styles = StyleSheet.create({
    root: {
        flex: 1,
        width: '100%',
        backgroundColor: '#fff',
    },
    rootTablet: {
        height: '100%',
    },
    body: {
        flex: 1,
        width: '100%',
    },
    listScroll: {
        flex: 1,
        width: '100%',
        minHeight: 0,
    },
    listContent: {
        paddingBottom: 16,
        flexGrow: 1,
    },
    listContentEmpty: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyMessage: {
        color: '#593060',
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
        paddingHorizontal: 24,
    },
    addButtonRow: {
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingTop: 8,
        paddingBottom: 8,
    },
    title: {
        display: 'flex', 
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 8,
        paddingBottom: 16,
        paddingHorizontal: 16,
        marginBottom: 8,
        minHeight: 48,
    },
    buttonContainer: {
        width: '100%', 
        display: 'flex', 
        flexDirection: 'row', 
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        paddingLeft: '4%', 
        paddingRight: '4%',
        marginBottom: '6%'
    },
    backButtonContainer: {
        display: 'flex', 
        flexDirection: 'row', 
        alignItems: 'center',
        flexShrink: 1,
    },
    header: {
        color: '#593060',
        fontSize: 30,
        fontWeight: '600',
        textAlign: 'center',
        width: '100%',
    },
    closeButton: {
        alignSelf: 'center',
        flexShrink: 0,
    },
    smallHeader: {
        color: '#593060',
        fontSize: 22,
        fontWeight: '500',
        flexShrink: 1,
        paddingLeft: 8,
    },
      iconHolder: {
        backgroundColor: 'white', 
        height: 36, 
        width: 36, 
        borderRadius: 100, 
        display: 'flex', 
        flexDirection: 'row', 
        justifyContent: 'center', 
        alignItems: 'center'
      },
    addFolderContainer: {
        width: '100%',
        paddingTop: 24,
        paddingHorizontal: '5%',
        alignItems: 'center',
    },
    addFolderInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: 24,
    },
    addFolderInput: {
        color: '#593060',
        fontSize: 22,
        fontWeight: 'bold',
        borderBottomColor: '#593060',
        borderBottomWidth: 2,
        width: '70%',
        marginLeft: '5%',
    },
    addFolderHeading: {
        fontWeight: '600',
        fontSize: 40,
        color: '#593060',
        marginBottom: 28,
        textAlign: 'center',
    }
})
