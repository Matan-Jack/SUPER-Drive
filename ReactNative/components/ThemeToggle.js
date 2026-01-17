import React, { useMemo } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getThemeToggleStyles } from '../styles/ThemeToggleStyles';

export default function ThemeToggle() {
  const { theme, toggleTheme, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => getThemeToggleStyles(colors), [colors]);

  return (
    <TouchableOpacity
      style={[
        styles.button, 
        { top: insets.top + 10 }
      ]}
      onPress={toggleTheme}
    >
      <Text style={{ fontSize: 20 }}>{theme === 'light' ? '🌙' : '☀️'}</Text>
    </TouchableOpacity>
  );
}