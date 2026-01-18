import React, { useMemo } from 'react';
import { View, Text, Modal, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../context/ThemeContext';
import { getProfileModalStyles } from '../../../styles/ProfileModalStyles';

export default function ProfileModal({ visible, onClose, user, onLogout }) {
  const { colors } = useTheme();
  const styles = useMemo(() => getProfileModalStyles(colors), [colors]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <View style={styles.modalContainer}>
          {/* Close Button */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Profile Image */}
          <View style={styles.avatarContainer}>
            {user?.image ? (
              <Image 
                source={{ uri: user.image }} 
                style={styles.avatar} 
                onError={(e) => console.log("ProfileModal Avatar Error:", e.nativeEvent.error)}
              />
            ) : (
              <Ionicons name="person-circle" size={100} color={colors.textSecondary} />
            )}
          </View>

          {/* User Info */}
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.username}>{user?.username}</Text>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}
