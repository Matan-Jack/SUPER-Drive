// Import React to enable JSX and component definition
import React from 'react';

// Import basic React Native UI components
import { View, TextInput, TouchableOpacity, Image } from 'react-native';

// Import Ionicons icon set from Expo
import { Ionicons } from '@expo/vector-icons';

// Import styles for the main page layout
import { styles } from '../../../styles/TopBarStyle';

// Import centralized color definitions
import { lightColors as colors } from '../../../styles/colors';

// TopBar component receives callback functions and user avatar as props
export default function TopBar({ onMenuPress, onProfilePress, userAvatar }) {
  return (
    // Main container for the top navigation bar
    <View style={styles.topBar}>

      {/* Menu button (hamburger icon) */}
      <TouchableOpacity onPress={onMenuPress} style={styles.menuBtn}>
        <Ionicons 
          name="menu"            // Menu icon
          size={28}              // Icon size in pixels
          color={colors.textTitle} // Primary text color
        />
      </TouchableOpacity>
      
      {/* Search input container */}
      <View style={styles.searchContainer}>
        <Ionicons 
          name="search" 
          size={20} 
          color={colors.textSecondary} // Secondary (muted) color
        />

        {/* Search text input */}
        <TextInput 
          style={styles.searchInput} 
          placeholder="Search in SUPER drive" 
          placeholderTextColor={colors.textSecondary}
        />
      </View>

      {/* Profile / avatar button */}
      <TouchableOpacity onPress={onProfilePress} style={styles.avatarBtn}>
        
        {/* If a user avatar URL exists, show the image */}
        {userAvatar ? (
          <Image 
            source={{ uri: userAvatar }} // Remote image source
            style={[styles.avatar, { borderRadius: 50 }]} // Ensure it is round
          />
        ) : (
          // Fallback icon if no avatar is provided
          <Ionicons 
            name="person-circle" 
            size={34} 
            color={colors.textSecondary} 
          />
        )}
      </TouchableOpacity>

    </View>
  );
}
