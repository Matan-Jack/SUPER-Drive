import { StyleSheet } from 'react-native';
import { lightColors as colors } from './colors';

export const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  menuBtn: {
    padding: 8,
    marginRight: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: colors.textTitle,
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
