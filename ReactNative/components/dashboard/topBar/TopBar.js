import React, { useMemo } from 'react';
import { View, TextInput, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../context/ThemeContext';
import { getTopBarStyles } from '../../../styles/TopBarStyles';
// TopBar component receives callback functions and user avatar as props
export default function TopBar({ onMenuPress, onProfilePress, userAvatar }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => getTopBarStyles(colors), [colors]);

  return (
    // Main container for the top navigation bar
    <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>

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
          placeholderTextColor={colors.placeholder}
        />
      </View>

      {/* Profile / avatar button */}
      <TouchableOpacity onPress={onProfilePress} style={styles.avatarBtn}>
        
        {/* If a user avatar URL exists, show the image */}
        {userAvatar ? (
          <Image 
            source={{ uri: userAvatar }} // Remote image source
            style={styles.avatar} // Ensure it is round
            onError={(e) => console.log("TopBar Avatar Error:", e.nativeEvent.error)}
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
