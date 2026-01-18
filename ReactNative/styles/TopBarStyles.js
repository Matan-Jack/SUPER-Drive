import { StyleSheet } from 'react-native';

export const getTopBarStyles = (colors) => StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
    zIndex: 100, // Ensure dropdown appears above other elements
  },
  menuBtn: {
    padding: 8,
    marginRight: 8,
  },
  avatarBtn: {
    padding: 2,
    borderRadius: 50,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});
