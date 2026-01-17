import React, { useMemo, useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Image, FlatList, Text, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../../context/ThemeContext';
import { getTopBarStyles } from '../../../styles/TopBarStyles';
import { useDashboard } from '../../../context/DashboardContext';

// TopBar component receives callback functions and user avatar as props
export default function TopBar({ onMenuPress, onProfilePress, userAvatar, onSearchSubmit }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => getTopBarStyles(colors), [colors]);
  const { searchFiles, openFile, enterFolder } = useDashboard();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Debounced search
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.trim().length > 0) {
        const data = await searchFiles(query);
        // Filter out deleted/trashed files if backend doesn't already
        const validResults = Array.isArray(data) ? data.filter(f => !f.trashed && !f.isDeleted) : [];
        setResults(validResults);
        setShowDropdown(true);
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  return (
    // Main container for the top navigation bar
    <View style={[styles.topBar, { paddingTop: insets.top + 10, zIndex: 100 }]}>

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
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => { setShowDropdown(false); onSearchSubmit(query); }}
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

      {/* Search Dropdown */}
      {showDropdown && results.length > 0 && (
        <View style={styles.dropdownContainer}>
          <FlatList
            data={results}
            keyExtractor={(item) => (item.id || item._id).toString()}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.dropdownItem}
                onPress={() => {
                  setShowDropdown(false);
                  Keyboard.dismiss();
                  item.type === 'dir' || item.type === 'folder' ? enterFolder(item) : openFile(item);
                }}
              >
                <Text style={styles.dropdownText} numberOfLines={1}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}
