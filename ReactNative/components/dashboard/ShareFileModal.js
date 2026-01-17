import React, { useMemo } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getShareFileModalStyles } from '../../styles/ShareFileModalStyles';

export default function ShareFileModal({
  visible,
  username,
  onChangeUsername,
  role,
  onChangeRole,
  loading,
  onClose,
  onSubmit
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => getShareFileModalStyles(colors), [colors]);

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Share</Text>
          <TextInput
            style={styles.input}
            placeholder="Username"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            value={username}
            onChangeText={onChangeUsername}
          />
          <View style={styles.roleRow}>
            <TouchableOpacity
              style={[styles.roleBtn, role === 'viewer' && styles.roleBtnActive]}
              onPress={() => onChangeRole('viewer')}
            >
              <Text style={[styles.roleText, role === 'viewer' && styles.roleTextActive]}>
                Viewer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleBtn, role === 'editor' && styles.roleBtnActive]}
              onPress={() => onChangeRole('editor')}
            >
              <Text style={[styles.roleText, role === 'editor' && styles.roleTextActive]}>
                Editor
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleBtn, role === 'remove' && styles.roleBtnDanger]}
              onPress={() => onChangeRole('remove')}
            >
              <Text style={[styles.roleText, styles.roleTextDanger]}>
                Remove
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose} style={styles.actionBtn}>
              <Text style={styles.actionText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onSubmit} style={styles.actionBtn} disabled={loading}>
              <Text style={styles.actionText}>
                {loading ? 'Working...' : 'Apply'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
