// Import React to enable JSX
import React, { useMemo } from 'react';

// Import core React Native UI components
import { View, Text, TouchableOpacity, Modal } from 'react-native';

// Import Ionicons icon set from Expo
import { Ionicons } from '@expo/vector-icons';

// Import theme context
import { useTheme } from '../../../context/ThemeContext';

// Import specific styles
import { getSideMenuStyles } from '../../../styles/SideMenuStyles';

// SideMenu component definition
// Props:
// - visible: controls whether the modal is shown
// - onClose: function to close the menu
// - onMenuItemPress: callback when a menu item is selected
// - topPadding: padding value for safe area (status bar)
// - currentFolder: the current folder object to check permissions
export default function SideMenu({ visible, onClose, onMenuItemPress, topPadding, currentFolder }) {
  const { colors } = useTheme();
  const styles = useMemo(() => getSideMenuStyles(colors), [colors]);

  return (
    // Modal component used to display the side menu
    <Modal
      visible={visible}            // Show or hide the modal
      transparent                  // Allow background transparency
      animationType="fade"         // Fade-in / fade-out animation
      onRequestClose={onClose}     // Handle Android back button
    >
      {/* Overlay that covers the entire screen */}
      <TouchableOpacity
        style={styles.modalOverlay} // Semi-transparent background
        activeOpacity={1}           // Disable opacity change on press
        onPress={onClose}           // Close menu when clicking outside
      >
        {/* Side menu container */}
        <View
          style={[
            styles.sideMenuContainer,        // Base side menu styling
            { paddingTop: topPadding + 20 }  // Adjust for safe area + spacing
          ]}
        >
          {/* Menu title */}
          <Text
            style={{
              fontSize: 22,
              fontWeight: 'bold',
              marginBottom: 20,
              marginLeft: 15,
              color: colors.textTitle
            }}
          >
            Menu
          </Text>

          {/* Recent menu item */}
          <TouchableOpacity
            style={styles.sideMenuItem}
            onPress={() => onMenuItemPress('recent')}
          >
            <Ionicons
              name="time-outline"          // Clock icon
              size={24}
              color={colors.textTitle}
            />
            <Text style={styles.sideMenuText}>Recent</Text>
          </TouchableOpacity>

          {/* Upload menu item */}
          {!currentFolder?.isShared && (
          <TouchableOpacity
            style={styles.sideMenuItem}
            onPress={() => onMenuItemPress('upload')}
          >
            <Ionicons
              name="cloud-upload-outline"  // Upload icon
              size={24}
              color={colors.textTitle}
            />
            <Text style={styles.sideMenuText}>Upload</Text>
          </TouchableOpacity>
          )}

          {/* Trash menu item */}
          <TouchableOpacity
            style={styles.sideMenuItem}
            onPress={() => onMenuItemPress('trash')}
          >
            <Ionicons
              name="trash-outline"         // Trash icon
              size={24}
              color={colors.textTitle}
            />
            <Text style={styles.sideMenuText}>Trash</Text>
          </TouchableOpacity>

        </View>
      </TouchableOpacity>
    </Modal>
  );
}
