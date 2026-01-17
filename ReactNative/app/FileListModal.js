import React from 'react';
import { View, Text, Modal, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../styles/colors';
import { FileItem } from '../components/file/FileItem';

export default function FileListModal({ 
  visible, 
  onClose, 
  title, 
  files, 
  isTrash, 
  onRestore, 
  onDelete,
  canDelete = true
}) {
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }) => (
    <FileItem 
      name={item.name}
      type={item.type}
      onPress={() => {}}
      onActionPress={() => {
        if (isTrash) {
          Alert.alert(
            "Trash Actions",
            "Choose an action",
            [
              { text: "Restore", onPress: () => onRestore && onRestore(item.id) },
              { text: "Delete Forever", onPress: () => onDelete && onDelete(item.id), style: 'destructive' },
              { text: "Cancel", style: "cancel" }
            ]
          );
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
        </View>

        {/* Content */}
        <FlatList
          data={files}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textTitle,
  },
  listContent: {
    padding: 16,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
});
