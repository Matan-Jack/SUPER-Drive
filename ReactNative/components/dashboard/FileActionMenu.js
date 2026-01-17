import React, { useMemo } from 'react';
import { Modal, View, TouchableOpacity, TouchableWithoutFeedback, Alert } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemedText } from '../themed-text';
import { IconSymbol } from '../ui/icon-symbol';
import { getFileActionMenuStyles } from '../../styles/FileActionMenuStyles';

export default function FileActionMenu() {
  const { actionFile, closeActionMenu, currentUser, enterFolder, openFile, toggleFavorite, moveToTrash, refresh, setIsRenaming } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getFileActionMenuStyles(colors), [colors]);

  if (!actionFile) return null;

  // בדיקת הרשאות בסיסית: אם אני הבעלים או שיש לי הרשאות (בהנחה שהשרת מחזיר ownerId)
  // אם אין מידע, נניח שיש הרשאה והשרת יחסום אם צריך
  const isOwner = currentUser && (actionFile.ownerId === currentUser.id || actionFile.userId === currentUser.id);
  const canEdit = isOwner; // אפשר להרחיב לבדיקת הרשאות שיתוף

  const handleAction = async (action) => {
    closeActionMenu();
    
    try {
      switch (action) {
        case 'enter':
          enterFolder(actionFile);
          break;
        case 'edit':
          openFile(actionFile);
          break;
        case 'rename':
          setIsRenaming(true);
          break;
        case 'favorite':
          await toggleFavorite(actionFile.id || actionFile._id, !actionFile.favorited);
          refresh();
          break;
        case 'trash':
          await moveToTrash(actionFile.id || actionFile._id);
          refresh();
          break;
        case 'share':
          Alert.alert('Share', 'Sharing functionality coming soon');
          break;
        case 'move':
          Alert.alert('Move', 'Move functionality coming soon');
          break;
      }
    } catch (error) {
      Alert.alert('Error', 'Action failed');
    }
  };

  const MenuOption = ({ icon, label, onPress, color }) => (
    <TouchableOpacity style={styles.option} onPress={onPress}>
      <IconSymbol size={24} name={icon} color={color || colors.textTitle} />
      <ThemedText style={[styles.optionText, color && { color }]}>{label}</ThemedText>
    </TouchableOpacity>
  );

  const isFolder = actionFile.type === 'dir' || actionFile.type === 'folder';
  const isImage = actionFile.type === 'image' || (actionFile.name && /\.(jpg|jpeg|png|gif)$/i.test(actionFile.name));
  const isFile = !isFolder && !isImage;

  return (
    <Modal transparent visible={!!actionFile} animationType="fade" onRequestClose={closeActionMenu}>
      <TouchableWithoutFeedback onPress={closeActionMenu}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.menuContainer}>
              <View style={styles.header}>
                <ThemedText type="defaultSemiBold" numberOfLines={1} style={styles.title}>
                  {actionFile.name}
                </ThemedText>
              </View>

              {isFolder && (
                <MenuOption icon="folder.fill" label="Enter Folder" onPress={() => handleAction('enter')} />
              )}

              {isFile && canEdit && (
                <MenuOption icon="pencil" label="Edit" onPress={() => handleAction('edit')} />
              )}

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
              
              {!canEdit && (
                 <View style={{ padding: 15 }}>
                    <ThemedText style={{ color: colors.textSecondary, textAlign: 'center' }}>
                       Read Only
                    </ThemedText>
                 </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}