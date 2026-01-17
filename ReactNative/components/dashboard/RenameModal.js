import React, { useState, useEffect, useMemo } from 'react';
import { Modal, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Text } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { getRenameModalStyles } from '../../styles/RenameModalStyles';

export default function RenameModal() {
  const { renamingFile, setRenamingFile, renameFile, refresh } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getRenameModalStyles(colors), [colors]);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (renamingFile) {
      setNewName(renamingFile.name);
    }
  }, [renamingFile]);

  const handleRename = async () => {
    if (!newName.trim()) return;
    try {
      const response = await renameFile(renamingFile.id || renamingFile._id, newName);
      if (response.ok) {
        refresh();
        setRenamingFile(null);
      } else {
        const errorData = await response.json().catch(() => ({}));
        Alert.alert('Error', errorData.error || 'Failed to rename');
      }
    } catch (error) {
      console.log("Rename error:", error);
      Alert.alert('Error', 'Failed to rename');
    }
  };

  if (!renamingFile) return null;

  return (
    <Modal transparent visible={!!renamingFile} animationType="fade" onRequestClose={() => setRenamingFile(null)}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Rename</Text>
          
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            autoFocus
            placeholder="Enter new name"
            placeholderTextColor={colors.placeholder}
          />

          <View style={styles.buttons}>
            <TouchableOpacity onPress={() => setRenamingFile(null)} style={styles.button}>
              <Text style={{ color: colors.textSecondary }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRename} style={[styles.button, styles.confirmButton]}>
              <Text style={{ color: colors.white, fontWeight: 'bold' }}>Rename</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}