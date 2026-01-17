import React, { useMemo } from 'react';
import { Modal, View, TouchableOpacity, TouchableWithoutFeedback, Alert, Text } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { IconSymbol } from '../ui/icon-symbol';
import { getFileActionMenuStyles } from '../../styles/FileActionMenuStyles';

export default function FileActionMenu() {
  // Destructure state and actions from the Dashboard Context.
  // actionFile: The file object currently selected for action (clicked on '...'). If null, menu is hidden.
  // currentFolder: The folder we are currently viewing (used to check if it's shared).
  const { actionFile, closeActionMenu, currentUser, enterFolder, openFile, toggleFavorite, moveToTrash, refresh, setRenamingFile, setMovingFile, currentFolder } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getFileActionMenuStyles(colors), [colors]);

  // If no file is selected, do not render the modal.
  if (!actionFile) return null;

  // --- Permissions Logic ---
  
  // Check if we are currently inside a "Shared with me" folder.
  const isSharedFolder = currentFolder?.isShared;

  // Determine if the user has permission to edit/delete.
  // Rule: We can perform actions if we are NOT inside a read-only shared folder.
  // (We allow deleting/removing shared folders themselves when viewing them from the root).
  const canEdit = !isSharedFolder; 

  const handleAction = async (action) => {
    // Close the menu immediately when an action is selected
    closeActionMenu();
    
    try {
      switch (action) {
        case 'enter':
          // Navigate into the selected folder
          enterFolder(actionFile);
          break;
        case 'edit':
          // Open the file viewer/editor modal
          openFile(actionFile);
          break;
        case 'rename':
          // Open the rename modal
          setRenamingFile(actionFile);
          break;
        case 'favorite':
          // Toggle the 'favorited' status via API
          await toggleFavorite(actionFile.id || actionFile._id, !actionFile.favorited);
          refresh();
          break;
        case 'trash':
          // Move the item to trash via API
          await moveToTrash(actionFile.id || actionFile._id);
          refresh();
          break;
        case 'share':
          
          break;
        case 'move':
          setMovingFile(actionFile);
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
  const isFolder = actionFile.type === 'dir' || actionFile.type === 'folder';
  const isImage = actionFile.type === 'image' || (actionFile.name && /\.(jpg|jpeg|png|gif)$/i.test(actionFile.name));
  const isFile = !isFolder && !isImage;

  return (
    <Modal transparent visible={!!actionFile} animationType="fade" onRequestClose={closeActionMenu}>
      {/* Touching the background overlay closes the menu */}
      <TouchableWithoutFeedback onPress={closeActionMenu}>
        <View style={styles.overlay}>
          {/* Prevent touches inside the menu from closing it */}
          <TouchableWithoutFeedback>
            <View style={styles.menuContainer}>
              {/* Header displaying the file name */}
              <View style={styles.header}>
                <Text numberOfLines={1} style={styles.title}>
                  {actionFile.name}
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
                    icon={actionFile.favorited ? "star.fill" : "star"} 
                    label={actionFile.favorited ? "Unfavorite" : "Favorite"} 
                    onPress={() => handleAction('favorite')} 
                    color={actionFile.favorited ? colors.primary : undefined}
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