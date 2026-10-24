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
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { PrimaryButton } from '../../src/components/Buttons';
import { AppInput } from '../../src/components/AppInput';
import { GlassCard } from '../../src/components/GlassCard';
import { useAppStore } from '../../src/stores/appStore';

const PRESETS = [100, 200, 350, 500, 700, 1000];

function OnboardingProgress({ step }: { step: number }) {
  return (
    <View style={styles.progressRow}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={[styles.progressBar, i <= step ? styles.progressActive : styles.progressInactive]}
        />
      ))}
    </View>
  );
}

export default function MileageScreen() {
  const router = useRouter();
  const { pendingVehicle, setPendingVehicle } = useAppStore();

  const [km, setKm] = useState(
    pendingVehicle.currentKm > 0 ? String(pendingVehicle.currentKm) : '',
  );
  const [weekly, setWeekly] = useState(
    pendingVehicle.weeklyKm > 0 ? String(pendingVehicle.weeklyKm) : '',
  );
  const [selectedPreset, setSelectedPreset] = useState<number | null>(
    PRESETS.includes(pendingVehicle.weeklyKm) ? pendingVehicle.weeklyKm : null,
  );

  const isValid = km.trim() && weekly.trim();

  function save() {
    setPendingVehicle({
      ...pendingVehicle,
      currentKm: parseFloat(km) || 0,
      weeklyKm: parseFloat(weekly) || 200,
      lastCheckinDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    });
    router.push('/onboarding/survey');
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Text style={{ fontSize: 22 }}>📍</Text>
            </View>
            <View>
              <Text style={styles.title}>Kilometraje actual</Text>
              <Text style={styles.stepLabel}>Paso 2 de 3</Text>
            </View>
          </View>

          <OnboardingProgress step={1} />

          {/* KM grande */}
          <GlassCard style={styles.kmCard} glow>
            <Text style={styles.kmLabel}>Lectura actual del odómetro</Text>
            <View style={styles.kmRow}>
              <AppInput
                value={km}
                onChangeText={setKm}
                placeholder="0"
                keyboardType="number-pad"
                style={styles.kmInput}
              />
              <Text style={styles.kmUnit}>km</Text>
            </View>
          </GlassCard>

          {/* Presets */}
          <Text style={styles.fieldLabel}>Distancia semanal estimada</Text>
          <View style={styles.presets}>
            {PRESETS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.preset, selectedPreset === p && styles.presetActive]}
                onPress={() => {
                  setSelectedPreset(p);
                  setWeekly(String(p));
                }}
              >
                <Text
                  style={[
                    styles.presetText,
                    selectedPreset === p && styles.presetTextActive,
                  ]}
                >
                  {p} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <AppInput
            value={weekly}
            onChangeText={(t) => {
              setWeekly(t);
              setSelectedPreset(PRESETS.includes(Number(t)) ? Number(t) : null);
            }}
            placeholder="O ingresa un valor personalizado"
            keyboardType="number-pad"
            style={{ marginTop: 8 }}
          />
          <Text style={styles.hint}>Usado para estimar tus km actuales entre registros.</Text>

          <PrimaryButton
            label="Continuar"
            onPress={save}
            disabled={!isValid}
            style={{ marginTop: 32 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, gap: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.blueAlpha10,
    borderWidth: 1,
    borderColor: Colors.blueAlpha30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text },
  stepLabel: { fontSize: 13, color: Colors.text2 },
  progressRow: { flexDirection: 'row', gap: 4, marginBottom: 32 },
  progressBar: { flex: 1, height: 3, borderRadius: 2 },
  progressActive: { backgroundColor: Colors.blue },
  progressInactive: { backgroundColor: Colors.glassBorder },
  kmCard: { padding: 24, alignItems: 'center', marginBottom: 24 },
  kmLabel: { fontSize: 13, color: Colors.text2, marginBottom: 12 },
  kmRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  kmInput: {
    fontSize: 44,
    fontWeight: '700',
    textAlign: 'center',
    width: 180,
    backgroundColor: 'transparent',
    borderWidth: 0,
    color: Colors.blue,
  },
  kmUnit: { fontSize: 16, fontWeight: '500', color: Colors.text2 },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 12 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  preset: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1.5,
    borderColor: Colors.glassBorder,
  },
  presetActive: {
    backgroundColor: Colors.blueAlpha20,
    borderColor: Colors.blue,
  },
  presetText: { fontSize: 13, fontWeight: '500', color: Colors.text2 },
  presetTextActive: { color: Colors.blue },
  hint: { fontSize: 12, color: Colors.text3, marginTop: 8 },
});
