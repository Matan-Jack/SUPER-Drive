import React, { useMemo, useState, useEffect } from 'react';
import { TouchableOpacity, View, Text, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/context/ThemeContext';
import { getFileItemStyles } from '../../styles/FileItemStyles';
import { API_BASE } from '@/config/api';

export function FileItem({ id, name, type, onPress, onActionPress }) {
  const { colors } = useTheme();
  const styles = useMemo(() => getFileItemStyles(colors), [colors]);
  const [imageUrl, setImageUrl] = useState(null);

  // זיהוי סוג הקובץ
  const isFolder = type === 'folder' || type === 'dir';
  const isImage = type === 'image';

  let iconName = 'doc.fill';
  let typeLabel = 'File';
  let iconColor = colors.textSecondary;

  if (isFolder) {
    iconName = 'folder.fill';
    typeLabel = 'Folder';
    iconColor = colors.primary;
  } else if (isImage) {
    iconName = 'photo.fill';
    typeLabel = 'Image';
    iconColor = colors.primary;
  }

  // טעינת תמונה אם הקובץ הוא מסוג תמונה
  useEffect(() => {
    let isMounted = true;
    if (isImage && id) {
      const fetchImage = async () => {
        try {
          const token = await AsyncStorage.getItem('token');
          const response = await fetch(`${API_BASE}/api/files/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            // ה-API מחזיר את התוכן בפורמט Data URL (למשל data:image/png;base64,...)
            if (isMounted && data.content) {
              setImageUrl(data.content);
            }
          }
        } catch (e) {
          console.error("Failed to fetch image thumbnail", e);
        }
      };
      fetchImage();
    }
    return () => { isMounted = false; };
  }, [id, isImage]);

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
    >
      {isImage && imageUrl ? (
        <Image 
          source={{ uri: imageUrl }} 
          style={{ width: 40, height: 40, borderRadius: 4 }} 
          resizeMode="cover" 
          pointerEvents="none"
        />
      ) : (
        <IconSymbol
          size={40}
          name={iconName}
          color={iconColor}
        />
      )}
      <View style={styles.textContainer}>
        <Text style={[styles.fileName, { color: colors.textTitle }]}>{name}</Text>
        <Text style={[styles.fileType, { color: colors.textSecondary }]}>
          {typeLabel}
        </Text>
      </View>
      <TouchableOpacity onPress={onActionPress} style={styles.actionButton}>
        <IconSymbol size={20} name="ellipsis" color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}