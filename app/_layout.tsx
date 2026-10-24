import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAppStore } from '../src/stores/appStore';
import { Colors } from '../src/theme/colors';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const loadSession = useAppStore((s) => s.loadSession);
  const authState = useAppStore((s) => s.authState);
  const vehicles = useAppStore((s) => s.vehicles);

  // Carga inicial de sesión
  useEffect(() => {
    loadSession();
  }, []);

  // Redirige según el estado de auth
  useEffect(() => {
    if (authState === 'loading') return;

    const inAuth = segments[0] === '(auth)';
    const inApp = segments[0] === '(app)';
    const inOnboarding = segments[0] === 'onboarding';

    if (authState === 'unauthenticated') {
      if (!inAuth) router.replace('/(auth)/welcome');
    } else {
      // autenticado
      if (inAuth) {
        if (vehicles.length === 0) {
          router.replace('/onboarding/vehicle');
        } else {
          router.replace('/(app)/');
        }
      }
    }
  }, [authState, segments, vehicles.length]);

  if (authState === 'loading') {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.blue} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Slot />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
