import { StyleSheet } from 'react-native';

export const getMoveFileModalStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  moveText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textTitle,
  },
  breadcrumbs: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: colors.inputBackground,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  pathText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textTitle,
  },
  folderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  folderName: {
    marginLeft: 15,
    fontSize: 16,
    color: colors.textTitle,
  },
  selectedFolderItem: {
    backgroundColor: colors.primaryLight,
  },
  selectedFolderText: {
    color: colors.primary,
    fontWeight: 'bold',
  },

});
