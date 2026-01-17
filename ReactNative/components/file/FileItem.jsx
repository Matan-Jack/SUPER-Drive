import React, { useMemo, useState, useEffect } from 'react';
import { TouchableOpacity, View, Text, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/context/ThemeContext';
import { useDashboard } from '../../context/DashboardContext';
import { getFileItemStyles } from '../../styles/FileItemStyles';
import { API_BASE } from '../../config/api';

export function FileItem({ id, name, type, favorited, favoritedBy, onPress, onActionPress }) {
  const { colors } = useTheme();
  const { currentUser } = useDashboard();
  const styles = useMemo(() => getFileItemStyles(colors), [colors]);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  // זיהוי סוג הקובץ
  const isFolder = type === 'folder' || type === 'dir';
  const isImage = type === 'image' || (name && /\.(jpg|jpeg|png|gif|webp|bmp|heic)$/i.test(name));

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

  const isFavorited = useMemo(() => {
    if (favoritedBy && currentUser && Array.isArray(favoritedBy)) {
      return favoritedBy.includes(currentUser.id);
    }
    return Boolean(favorited);
  }, [favoritedBy, currentUser, favorited]);

  useEffect(() => {
    setImageUrl(null);
    setImageLoadError(false);
    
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
            if (isMounted && data.content) {
              if (data.content.startsWith('data:')) {
                setImageUrl(data.content);
              } else {
                const mime = data.mimeType || 'image/jpeg';
                setImageUrl(`data:${mime};base64,${data.content}`);
              }
            }
          }
        } catch (e) {
          console.error("Failed to fetch image thumbnail", e);
          if (isMounted) setImageLoadError(true);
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
      {isImage && imageUrl && !imageLoadError ? (
        <Image 
          source={{ uri: imageUrl }} 
          style={{ width: 40, height: 40, borderRadius: 4 }} 
          resizeMode="cover" 
          pointerEvents="none"
          onError={() => setImageLoadError(true)}
        />
      ) : (
        <IconSymbol
          size={40}
          name={iconName}
          color={iconColor}
        />
      )}
      <View style={styles.textContainer}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[styles.fileName, { color: colors.textTitle }]}>{name}</Text>
          {isFavorited && (
            <IconSymbol size={14} name="star.fill" color={colors.primary} />
          )}
        </View>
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
