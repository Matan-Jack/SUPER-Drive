import { StyleSheet } from 'react-native';

export const getSideMenuStyles = (colors) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    flexDirection: 'row', // Allows the menu to take up part of the width
  },
  sideMenuContainer: {
    width: '75%', // Drawer width
    backgroundColor: colors.card,
    height: '100%',
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sideMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  sideMenuText: {
    fontSize: 16,
    marginLeft: 15,
    color: colors.textTitle,
    fontWeight: '500',
  },
});
