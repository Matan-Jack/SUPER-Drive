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
  dropdownContainer: {
    position: 'absolute',
    top: 60, // Adjust based on TopBar height
    left: 60, // Adjust based on layout (menu button width + margins)
    right: 60, // Adjust based on layout (avatar button width + margins)
    backgroundColor: colors.card,
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    maxHeight: 200,
    zIndex: 1000,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dropdownText: {
    color: colors.textTitle,
    fontSize: 14,
  },
});