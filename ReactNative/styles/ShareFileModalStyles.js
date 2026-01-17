import { StyleSheet } from 'react-native';

export const getShareFileModalStyles = (colors) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textTitle,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: colors.textTitle,
  },
  roleRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  roleBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '22',
  },
  roleBtnDanger: {
    borderColor: colors.error,
    backgroundColor: colors.error + '22',
  },
  roleText: {
    fontSize: 14,
    color: colors.textTitle,
    fontWeight: '600',
  },
  roleTextActive: {
    color: colors.primary,
  },
  roleTextDanger: {
    color: colors.error,
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  actionText: {
    color: colors.primary,
    fontWeight: '600',
  },
});
