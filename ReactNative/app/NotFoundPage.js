import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { styles } from '../styles/NotFoundPageStyles';

export default function NotFoundPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[
      styles.container, 
      { 
        paddingTop: insets.top,
        paddingBottom: insets.bottom 
      }
    ]}>
      <View style={styles.contentWrapper}>
        <Text style={styles.errorCode}>404</Text>
        <Text style={styles.errorMessage}>We couldn't find the page you were looking for.</Text>
        
        {/*a button to login */}
        <TouchableOpacity style={styles.button} onPress={() => router.replace('/LoginPage')}>
          <Text style={styles.buttonText}>Go to Drive</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
