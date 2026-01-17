import React, { useState, useEffect, useMemo } from 'react';
import { Modal, View, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemedText } from '../themed-text';
import { IconSymbol } from '../ui/icon-symbol';
import { getFileViewerModalStyles } from '../../styles/FileViewerModalStyles';

export default function FileViewerModal() {
  const { selectedFile, closeFile, updateFile, isFileLoading, refresh } = useDashboard();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getFileViewerModalStyles(colors), [colors]);
  
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedFile) {
      setContent(selectedFile.content || '');
      setIsEditing(false);
    }
  }, [selectedFile]);

  if (!selectedFile) return null;

  const isImage = selectedFile.type === 'image' || (selectedFile.content && selectedFile.content.startsWith('data:image'));

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await updateFile(selectedFile.id || selectedFile._id, content);
      if (response.ok) {
        setIsEditing(false);
        refresh();
        Alert.alert('Success', 'File saved successfully');
      } else {
        Alert.alert('Error', 'Failed to save file');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save file');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={!!selectedFile}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeFile}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={closeFile} style={styles.headerBtn}>
            <ThemedText style={{ color: colors.primary }}>Close</ThemedText>
          </TouchableOpacity>
          
          <ThemedText type="defaultSemiBold" style={styles.title} numberOfLines={1}>
            {selectedFile.name}
          </ThemedText>

          {!isImage && !isFileLoading && (
            <TouchableOpacity 
              onPress={isEditing ? handleSave : () => setIsEditing(true)} 
              style={styles.headerBtn}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <ThemedText style={{ color: colors.primary, fontWeight: 'bold' }}>
                  {isEditing ? 'Save' : 'Edit'}
                </ThemedText>
              )}
            </TouchableOpacity>
          )}
          {(isImage || isFileLoading) && <View style={{ width: 40 }} />} 
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isFileLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
          ) : isImage ? (
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: selectedFile.content }} 
                style={styles.image} 
                resizeMode="contain" 
              />
            </View>
          ) : isEditing ? (
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
              <ScrollView contentContainerStyle={styles.scrollContent}>
                <TextInput
                  style={styles.textInput}
                  multiline
                  value={content}
                  onChangeText={setContent}
                  autoFocus={true}
                  placeholder="File content is empty"
                  placeholderTextColor={colors.placeholder}
                  scrollEnabled={false} // ScrollView handles scrolling
                />
              </ScrollView>
            </KeyboardAvoidingView>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <ThemedText style={styles.textInput}>
                {content || "File content is empty"}
              </ThemedText>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}