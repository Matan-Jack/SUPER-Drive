import React, { useMemo } from 'react';
import { Modal, View, TouchableOpacity, TouchableWithoutFeedback, Alert, Text } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { IconSymbol } from '../ui/icon-symbol';
import { getFileActionMenuStyles } from '../../styles/FileActionMenuStyles';

export default function FileActionMenu() {
  const { actionFile, closeActionMenu, currentUser, enterFolder, openFile, toggleFavorite, moveToTrash, refresh, setRenamingFile, setMovingFile, currentFolder, files } = useDashboard();

  const { colors } = useTheme();
  const styles = useMemo(() => getFileActionMenuStyles(colors), [colors]);

  // Use the live file from the files list to ensure we have the latest state (e.g. favorited status)
  const file = useMemo(() => {
    if (!actionFile) return null;
    return files.find(f => (f.id || f._id) === (actionFile.id || actionFile._id)) || actionFile;
  }, [files, actionFile]);

  if (!file) return null;

  // Check if we are currently inside a "Shared with me" folder.
  const isSharedFolder = currentFolder?.isShared;

  const canEdit = !isSharedFolder;

  // Calculate isFavorited based on favoritedBy array
  const currentUserId = currentUser?.id || currentUser?.userId || currentUser?._id;
  const isFavorited = file.favoritedBy && currentUserId && file.favoritedBy.includes(currentUserId);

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
          
          break;
        case 'move':
          setMovingFile(file);
          break;
      }
    } catch (error) {
      Alert.alert('Error', 'Action failed');
    }
  };

  // Helper component to render a single menu row
  const MenuOption = ({ icon, label, onPress, color }) => (
    <TouchableOpacity style={styles.option} onPress={onPress}>
      <IconSymbol size={24} name={icon} color={color || colors.textTitle} />
      <Text style={[styles.optionText, color && { color }]}>{label}</Text>
    </TouchableOpacity>
  );

  // Identify file type for conditional rendering
  const isFolder = file.type === 'dir' || file.type === 'folder';
  const isImage = file.type === 'image' || (file.name && /\.(jpg|jpeg|png|gif)$/i.test(file.name));
  const isFile = !isFolder && !isImage;

  return (
    <Modal transparent visible={!!file} animationType="fade" onRequestClose={closeActionMenu}>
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
                <MenuOption icon="folder.fill" label="Enter Folder" onPress={() => handleAction('enter')} />
              )}

              {/* Option: Edit File (only for editable files and if permissions allow) */}
              {isFile && canEdit && (
                <MenuOption icon="pencil" label="Edit" onPress={() => handleAction('edit')} />
              )}

              {/* Options available only if user has edit permissions */}
              {canEdit && (
                <>
                  <MenuOption 
                    icon={isFavorited ? "star.fill" : "star"} 
                    label={isFavorited ? "Unfavorite" : "Favorite"} 
                    onPress={() => handleAction('favorite')} 
                    color={isFavorited ? colors.primary : undefined}
                  />
                  <MenuOption icon="square.and.arrow.up" label="Share" onPress={() => handleAction('share')} />
                  <MenuOption icon="pencil.line" label="Rename" onPress={() => handleAction('rename')} />
                  <MenuOption icon="folder" label="Move" onPress={() => handleAction('move')} />
                  <View style={styles.divider} />
                  <MenuOption icon="trash" label="Move to Trash" onPress={() => handleAction('trash')} color={colors.error} />
                </>
              )}
              
              {/* Read-only indicator if permissions are missing */}
              {!canEdit && (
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
  );
}
