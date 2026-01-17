import React, { useMemo } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTheme } from '@/context/ThemeContext';
import { getFileItemStyles } from '../../styles/FileItemStyles';

export function FileItem({ name, type, onPress, onActionPress }) {
  const { colors } = useTheme();
  const styles = useMemo(() => getFileItemStyles(colors), [colors]);

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={onPress}
    >
      <IconSymbol
        size={40}
        name={type === 'folder' ? 'folder.fill' : 'doc.fill'}
        color={type === 'folder' ? colors.primary : colors.textSecondary}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.fileName, { color: colors.textTitle }]}>{name}</Text>
        <Text style={[styles.fileType, { color: colors.textSecondary }]}>
          {type === 'folder' ? 'Folder' : 'File'}
        </Text>
      </View>
      <TouchableOpacity onPress={onActionPress} style={styles.actionButton}>
        <IconSymbol size={20} name="ellipsis" color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}