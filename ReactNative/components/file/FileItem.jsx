import React, { useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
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
        <ThemedText type="defaultSemiBold" style={{ color: colors.textTitle }}>{name}</ThemedText>
        <ThemedText type="default" style={{ fontSize: 12, color: colors.textSecondary }}>
          {type === 'folder' ? 'Folder' : 'File'}
        </ThemedText>
      </View>
      <TouchableOpacity onPress={onActionPress} style={styles.actionButton}>
        <IconSymbol size={20} name="ellipsis" color={colors.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}