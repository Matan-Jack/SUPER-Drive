import { StyleSheet } from 'react-native';

export const getThemeToggleStyles = (colors) => StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    zIndex: 100,
    padding: 10,
    borderRadius: 20,
    borderWidth: 1,
    elevation: 5,
    backgroundColor: colors.card,
    borderColor: colors.border,
  },
});