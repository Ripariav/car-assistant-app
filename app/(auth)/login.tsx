import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../src/theme/colors';
import { PrimaryButton } from '../../src/components/Buttons';
import { AppInput } from '../../src/components/AppInput';
import { authService } from '../../src/services/auth';
import { useAppStore } from '../../src/stores/appStore';

export default function LoginScreen() {
  const loadSession = useAppStore((s) => s.loadSession);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim() || !password) {
      setError('Completa todos los campos.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const ok = await authService.login(email.trim(), password);
        if (!ok) { setError('Correo o contraseña incorrectos.'); return; }
      } else {
        const ok = await authService.register(email.trim(), password);
        if (!ok) { setError('Este correo ya está registrado.'); return; }
        await authService.login(email.trim(), password);
      }

      await loadSession(); // el _layout.tsx detecta el cambio y navega solo
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin
              ? 'Ingresa a tu cuenta CarInspector'
              : 'Empieza a monitorear tu vehículo hoy'}
          </Text>

          {/* Tab toggle */}
          <View style={styles.tabRow}>
            {[
              { label: 'Entrar', value: true },
              { label: 'Registrarse', value: false },
            ].map(({ label, value }) => (
              <TouchableOpacity
                key={label}
                style={[styles.tab, isLogin === value && styles.tabActive]}
                onPress={() => { setIsLogin(value); setError(null); }}
              >
                <Text style={[styles.tabLabel, isLogin === value && styles.tabLabelActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Correo electrónico</Text>
          <AppInput
            value={email}
            onChangeText={setEmail}
            placeholder="tú@ejemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Contraseña</Text>
          <AppInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <PrimaryButton
            label={isLogin ? 'Entrar' : 'Crear cuenta'}
            onPress={submit}
            loading={loading}
            style={{ marginTop: 28 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 16, gap: 0 },
  title: { fontSize: 26, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: Colors.text2, marginBottom: 28 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.glass,
    borderRadius: 12,
    padding: 4,
    marginBottom: 28,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: Colors.blueAlpha30 },
  tabLabel: { fontSize: 14, fontWeight: '600', color: Colors.text3 },
  tabLabelActive: { color: Colors.blue },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  error: { fontSize: 13, color: Colors.red, marginTop: 12, fontWeight: '500' },
});
