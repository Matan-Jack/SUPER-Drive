import React, { useMemo } from 'react';
import { View, Text, Modal, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileItem } from '../components/file/FileItem';
import { useTheme } from '../context/ThemeContext';
import { getFileListModalStyles } from '../styles/FileListModalStyles';

export default function FileListModal({ 
  visible, 
  onClose, 
  title, 
  files, 
  isTrash, 
  onRestore, 
  onDelete,
  canDelete = true,
  onFilePress,
  onEmptyTrash,
  onActionPress
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => getFileListModalStyles(colors), [colors]);

  const renderItem = ({ item }) => (
    <FileItem 
      id={item.id || item._id}
      name={item.name}
      type={item.type}
      onPress={() => onFilePress && onFilePress(item)}
      onActionPress={() => {
        if (isTrash) {
          Alert.alert(
            "Trash Actions",
            "Choose an action",
            [
              { text: "Restore", onPress: () => onRestore && onRestore(item.id || item._id) },
              { text: "Delete Forever", onPress: () => onDelete && onDelete(item.id || item._id), style: 'destructive' },
              { text: "Cancel", style: "cancel" }
            ]
          );
        } else if (onActionPress && !item.isDeleted) {
          onActionPress(item);
        }
      }}
    />
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.textTitle} />
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
          {isTrash && files.length > 0 && (
            <TouchableOpacity onPress={onEmptyTrash} style={{ marginLeft: 'auto' }}>
              <Ionicons name="trash-outline" size={24} color={colors.error} />
            </TouchableOpacity>
          )}
        </View>

        {/* Content */}
        <FlatList
          data={files}
          keyExtractor={(item) => (item.id || item._id).toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No files found</Text>
            </View>
          }
        />
      </View>
    </Modal>
  );
}
