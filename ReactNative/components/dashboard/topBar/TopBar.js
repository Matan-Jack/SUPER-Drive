import React, { useMemo } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../context/ThemeContext';
import { getTopBarStyles } from '../../../styles/TopBarStyles';
import { useDashboard } from '../../../context/DashboardContext';
import SearchBar from './SearchBar';

// TopBar component receives callback functions and user avatar as props
export default function TopBar({ onMenuPress, onProfilePress, userAvatar, onSearchSubmit, topInset }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => getTopBarStyles(colors), [colors]);
  const { searchFiles, openFile, enterFolder } = useDashboard();
  const topPadding = typeof topInset === 'number' ? topInset : insets.top + 10;

  return (
    // Main container for the top navigation bar
    <View style={[styles.topBar, { paddingTop: topPadding, zIndex: 100 }]}>

      {/* Menu button (hamburger icon) */}
      <TouchableOpacity onPress={onMenuPress} style={styles.menuBtn}>
        <Ionicons 
          name="menu"            // Menu icon
          size={28}              // Icon size in pixels
          color={colors.textTitle} // Primary text color
        />
      </TouchableOpacity>
      
      {/* Search input */}
      <SearchBar
        searchFiles={searchFiles}
        onSelectResult={(item) => {
          item.type === 'dir' || item.type === 'folder' ? enterFolder(item) : openFile(item);
        }}
        onSubmitQuery={onSearchSubmit}
      />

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
