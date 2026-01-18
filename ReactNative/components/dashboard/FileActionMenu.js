import React, { useMemo, useState } from 'react';
import { Modal, View, TouchableOpacity, TouchableWithoutFeedback, Alert, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { getFileActionMenuStyles } from '../../styles/FileActionMenuStyles';
import ShareFileModal from './ShareFileModal';

export default function FileActionMenu() {
  const { actionFile, closeActionMenu, currentUser, enterFolder, openFile, toggleFavorite, moveToTrash, refresh, setRenamingFile, setMovingFile, files, shareFile, removeShare, currentFolder } = useDashboard();

  const { colors } = useTheme();
  const styles = useMemo(() => getFileActionMenuStyles(colors), [colors]);
  const [shareVisible, setShareVisible] = useState(false);
  const [shareUsername, setShareUsername] = useState('');
  const [shareRole, setShareRole] = useState('viewer');
  const [shareLoading, setShareLoading] = useState(false);
  const [shareTargetFile, setShareTargetFile] = useState(null);

  // Use the live file from the files list to ensure we have the latest state (e.g. favorited status)
  const file = useMemo(() => {
    if (!actionFile) return null;
    return files.find(f => (f.id || f._id) === (actionFile.id || actionFile._id)) || actionFile;
  }, [files, actionFile]);

  if (!file && !shareVisible) return null;

  const currentUserId = currentUser?.id || currentUser?.userId || currentUser?._id;
  const canWrite = file
    ? Boolean((currentUserId && file.ownerId === currentUserId) || file.canWrite)
    : false;
  const canMove = Boolean(file && currentUserId && file.ownerId === currentUserId);
  const canFavoriteOrTrash = Boolean(currentUserId);
  const canTrash = canFavoriteOrTrash && !(currentFolder?.isShared && file && file.ownerId !== currentUserId);

  // Calculate isFavorited based on favoritedBy array
  const isFavorited = file
    ? Boolean(file.favoritedBy && currentUserId && file.favoritedBy.includes(currentUserId))
    : false;

  const handleAction = async (action) => {
    // Close the menu immediately when an action is selected
    closeActionMenu();
    
    try {
      switch (action) {
        case 'enter':
          enterFolder(file);
          break;
        case 'edit':
          openFile(file);
          break;
        case 'rename':
          setRenamingFile(file);
          break;
        case 'favorite':
          // Just pass the ID, context handles the logic
          await toggleFavorite(actionFile.id || actionFile._id);
           // refresh() removed because toggleFavorite handles state optimistically
          break;
        case 'trash':
          // Move the item to trash via API
          await moveToTrash(actionFile.id || actionFile._id);
          // refresh() removed because moveToTrash handles state optimistically
          break;
        case 'share':
          setShareTargetFile(file);
          setShareVisible(true);
          break;
        case 'move':
          setMovingFile(file);
          break;
      }
    } catch (error) {
      Alert.alert('Error', 'Action failed');
    }
  };

  const handleShareSubmit = async () => {
    const username = shareUsername.trim();
    if (!username) {
      Alert.alert('Error', 'Username is required');
      return;
    }

    if (!shareTargetFile) return;

    setShareLoading(true);
    try {
      const fileId = shareTargetFile.id || shareTargetFile._id;
      if (shareRole === 'remove') {
        await removeShare(fileId, username);
        Alert.alert('Success', 'Permissions removed');
      } else {
        const permissions = shareRole === 'editor' ? ['read', 'write'] : ['read'];
        await shareFile(fileId, username, permissions);
        Alert.alert('Success', 'Shared successfully');
      }
      setShareVisible(false);
      setShareTargetFile(null);
      setShareUsername('');
      setShareRole('viewer');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to share');
    } finally {
      setShareLoading(false);
    }
  };

  const closeShareModal = () => {
    setShareVisible(false);
    setShareTargetFile(null);
    setShareRole('viewer');
  };

  // Helper component to render a single menu row
  const MenuOption = ({ icon, label, onPress, color }) => (
    <TouchableOpacity style={styles.option} onPress={onPress}>
      <Ionicons size={24} name={icon} color={color || colors.textTitle} />
      <Text style={[styles.optionText, color && { color }]}>{label}</Text>
    </TouchableOpacity>
  );

  // Identify file type for conditional rendering
  const isFolder = file ? file.type === 'dir' || file.type === 'folder' : false;
  const isImage = file ? file.type === 'image' || (file.name && /\.(jpg|jpeg|png|gif)$/i.test(file.name)) : false;
  const isFile = file ? !isFolder && !isImage : false;

  return (
    <>
      {file && (
        <Modal transparent visible animationType="fade" onRequestClose={closeActionMenu}>
          {/* Touching the background overlay closes the menu */}
          <TouchableWithoutFeedback onPress={closeActionMenu}>
            <View style={styles.overlay}>
              {/* Prevent touches inside the menu from closing it */}
              <TouchableWithoutFeedback>
                <View style={styles.menuContainer}>
                  <View style={styles.header}>
                    <Text numberOfLines={1} style={styles.title}>
                      {file.name}
                    </Text>
                  </View>

                  {/* Option: Enter Folder (only for directories) */}
                  {isFolder && (
                    <MenuOption icon="folder-open" label="Enter Folder" onPress={() => handleAction('enter')} />
                  )}

                  {/* Option: Edit File (only for editable files and if permissions allow) */}
                  {isFile && canWrite && (
                    <MenuOption icon="create-outline" label="Edit" onPress={() => handleAction('edit')} />
                  )}

                  {canFavoriteOrTrash && (
                    <MenuOption 
                      icon={isFavorited ? "star" : "star-outline"} 
                      label={isFavorited ? "Unfavorite" : "Favorite"} 
                      onPress={() => handleAction('favorite')} 
                      color={isFavorited ? colors.primary : undefined}
                    />
                  )}
                  {canWrite && (
                    <>
                      <MenuOption icon="share-social-outline" label="Share" onPress={() => handleAction('share')} />
                      <MenuOption icon="pencil-outline" label="Rename" onPress={() => handleAction('rename')} />
                      {canMove && (
                        <MenuOption icon="arrow-forward-circle-outline" label="Move" onPress={() => handleAction('move')} />
                      )}
                    </>
                  )}
                  {canTrash && (
                    <>
                      <View style={styles.divider} />
                      <MenuOption icon="trash-outline" label="Move to Trash" onPress={() => handleAction('trash')} color={colors.error} />
                    </>
                  )}
                  
                  {/* Read-only indicator if permissions are missing */}
                  {!canWrite && (
                     <View style={{ padding: 15 }}>
                        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
                           Read Only
                        </Text>
                     </View>
                  )}
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}

      <ShareFileModal
        visible={shareVisible}
        username={shareUsername}
        onChangeUsername={setShareUsername}
        role={shareRole}
        onChangeRole={setShareRole}
        loading={shareLoading}
        onClose={closeShareModal}
        onSubmit={handleShareSubmit}
      />
    </>
  );
}
