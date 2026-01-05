import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';
import { useAppSelector } from '../store/hooks';

export default function SplashScreen({ navigation }) {
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    const t = setTimeout(() => navigation.replace(user ? 'Main' : 'Login'), 900);
    return () => clearTimeout(t);
  }, [navigation, user]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, backgroundColor: theme.colors.background }}>
      <View style={{ width: 72, height: 72, borderRadius: 18, backgroundColor: theme.colors.primary, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'white', fontSize: 22, fontWeight: '700' }}>US</Text>
      </View>
      <Text variant="titleLarge">Universal Shop</Text>
      <ActivityIndicator />
    </View>
  );
}
