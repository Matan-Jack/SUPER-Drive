import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ThemeToggle() {
  const { theme, toggleTheme, colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      style={[
        styles.button, 
        { top: insets.top + 10, backgroundColor: colors.card, borderColor: colors.border }
      ]}
      onPress={toggleTheme}
    >
      <Text style={{ fontSize: 20 }}>{theme === 'light' ? '🌙' : '☀️'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    zIndex: 100,
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 5,
  },
});