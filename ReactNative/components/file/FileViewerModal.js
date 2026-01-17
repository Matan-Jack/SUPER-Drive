import React, { useState, useEffect, useMemo } from 'react';
import { Modal, View, TextInput, TouchableOpacity, ScrollView, Image, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDashboard } from '../../context/DashboardContext';
import { useTheme } from '../../context/ThemeContext';
import { IconSymbol } from '../ui/icon-symbol';
import { getFileViewerModalStyles } from '../../styles/FileViewerModalStyles';

export default function FileViewerModal() {
  const { selectedFile, closeFile, updateFile, isFileLoading, refresh, currentUser } = useDashboard();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getFileViewerModalStyles(colors), [colors]);
  
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  // זיהוי חכם יותר של תמונה: בודק סוג, סיומת, mimeType, ותוכן
  const isImage = useMemo(() => {
    if (!selectedFile) return false;
    
    // 1. בדיקה לפי סוג מוגדר (כמו בריאקט)
    if (selectedFile.type === 'image') return true;

    // 2. בדיקה לפי סיומת קובץ
    if (selectedFile.name && /\.(jpg|jpeg|png|gif|webp|bmp|heic|heif)$/i.test(selectedFile.name)) return true;

    // 3. בדיקה לפי mimeType
    if (selectedFile.mimeType && selectedFile.mimeType.startsWith('image/')) return true;

    // 4. בדיקה לפי תוכן (אם כבר נטען)
    if (selectedFile.content && typeof selectedFile.content === 'string' && selectedFile.content.startsWith('data:image')) return true;

    return false;
  }, [selectedFile]);

  // Permission check: Owner OR has 'write' permission
  const canEdit = useMemo(() => {
    if (!selectedFile || !currentUser) return false;
    const isOwner = selectedFile.ownerId === currentUser.id;
    const hasWritePermission = selectedFile.permissions && selectedFile.permissions.includes('write');
    // Note: Backend usually handles the 'permissions' array logic for shared files
    return isOwner || hasWritePermission;
  }, [selectedFile, currentUser]);

  useEffect(() => {
    if (selectedFile) {
      let fileContent = selectedFile.content || '';
      
      // אם זו תמונה והתוכן הוא Base64 נקי (ללא קידומת), נוסיף אותה (כמו בריאקט)
      if (isImage && fileContent && !fileContent.startsWith('data:')) {
        let mime = selectedFile.mimeType || 'image/jpeg';
        
        // ננסה לנחש mime לפי סיומת אם חסר
        if (!selectedFile.mimeType && selectedFile.name) {
           const name = selectedFile.name.toLowerCase();
           if (name.endsWith('.png')) mime = 'image/png';
           else if (name.endsWith('.gif')) mime = 'image/gif';
           else if (name.endsWith('.webp')) mime = 'image/webp';
        }
        
        fileContent = `data:${mime};base64,${fileContent}`;
      }

      setContent(fileContent);
      setIsEditing(false);
      setImageError(false);
    }
  }, [selectedFile, isImage]);

  if (!selectedFile) return null;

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

  const isContentSafeAsText = !isImage && content.length < 5000;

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
            <Text style={{ color: colors.primary }}>Close</Text>
          </TouchableOpacity>
          
          <Text style={[styles.title, { color: colors.textTitle }]} numberOfLines={1}>
            {selectedFile.name}
          </Text>
          {!isImage && !isFileLoading && canEdit && (
            <TouchableOpacity 
              onPress={isEditing ? handleSave : () => setIsEditing(true)} 
              style={styles.headerBtn}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={{ color: colors.primary, fontWeight: 'bold' }}>
                  {isEditing ? 'Save' : 'Edit'}
                </Text>
              )}
            </TouchableOpacity>
          )}
          {(isImage || isFileLoading) && <View style={{ width: 40 }} />} 
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isFileLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
          ) : (isImage || content.startsWith('data:image')) ? (
            <View style={styles.imageContainer}>
              {content && !imageError ? (
                <Image 
                  source={{ uri: content }} 
                  style={[styles.image, { width: '100%', height: '100%' }]} 
                  resizeMode="contain"
                  onError={(e) => {
                     console.log("Image load error:", e.nativeEvent.error);
                     setImageError(true);
                  }}
                />
              ) : (
                <Text style={{ color: colors.textSecondary }}>
                  {imageError ? "Failed to load image" : "Loading image..."}
                </Text>
              )}
            </View>
          ) : isEditing ? (
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
              style={{ flex: 1 }}
              keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
            >
              <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <TextInput
                  style={styles.textInput}
                  multiline
                  value={content}
                  onChangeText={setContent}
                  autoFocus={true}
                  placeholder="File content is empty"
                  placeholderTextColor={colors.placeholder}
                  scrollEnabled={false}
                />
              </ScrollView>
            </KeyboardAvoidingView>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <Text style={styles.textInput}>
                {isContentSafeAsText
                  ? (content || "File content is empty") 
                  : "File content is too large or binary to display as text."}
              </Text>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
