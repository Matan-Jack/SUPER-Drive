import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from '../../styles/MainPageStyles';
import { colors } from '../../styles/colors';
import FabMenu from '../../components/FabMenu';

export default function MainPage() {
  const insets = useSafeAreaInsets();
  
  // State
  const [currentFolder, setCurrentFolder] = useState({ id: null, name: 'Root', isShared: false });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      {/* --- Main Content Area --- */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.textSecondary }}>Files will appear here...</Text>
      </View>

      <FabMenu 
        currentFolder={currentFolder} 
        onUpdate={() => console.log("Refresh list needed")}
      />

    </View>
  );
}
