import React, { useState, useEffect, useMemo } from 'react';
import { Modal, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Text } from 'react-native';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { getRenameModalStyles } from '../../styles/RenameModalStyles';

export default function RenameModal() {
  const { actionFile, isRenaming, setIsRenaming, renameFile, refresh } = useDashboard();
  const { colors } = useTheme();
  const styles = useMemo(() => getRenameModalStyles(colors), [colors]);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (actionFile) {
      setNewName(actionFile.name);
    }
  }, [actionFile]);

  const handleRename = async () => {
    if (!newName.trim()) return;
    try {
      const response = await renameFile(actionFile.id || actionFile._id, newName);
      if (response.ok) {
        refresh();
        setIsRenaming(false);
      } else {
        Alert.alert('Error', 'Failed to rename');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to rename');
    }
  };

  if (!isRenaming) return null;

  return (
    <Modal transparent visible={isRenaming} animationType="fade" onRequestClose={() => setIsRenaming(false)}>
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
            <TouchableOpacity onPress={() => setIsRenaming(false)} style={styles.button}>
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