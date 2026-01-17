import { StyleSheet } from 'react-native';

export const getFileItemStyles = (colors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  textContainer: {
    marginLeft: 16,
    flex: 1,
  },
  actionButton: {
    padding: 8,
  },
});