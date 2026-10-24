import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../../src/theme/colors';
import { GlassCard } from '../../../src/components/GlassCard';

type UnitMode = 'km' | 'mi';

export default function PreferencesScreen() {
  const router = useRouter();
  const [unit, setUnit] = useState<UnitMode>('km');
  const [ghostMileage, setGhostMileage] = useState(true);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Unidades y preferencias</Text>
        </View>

        <Text style={s.sectionLabel}>UNIDAD DE DISTANCIA</Text>
        <GlassCard style={{ overflow: 'hidden', padding: 0 }}>
          {(['km', 'mi'] as UnitMode[]).map((u, i) => (
            <View key={u}>
              <TouchableOpacity style={s.optRow} onPress={() => setUnit(u)} activeOpacity={0.7}>
                <View>
                  <Text style={s.optLabel}>{u === 'km' ? 'Kilómetros (km)' : 'Millas (mi)'}</Text>
                  <Text style={s.optSub}>{u === 'km' ? 'Usado en Colombia y la mayoría de países' : 'Usado en EE.UU. y Reino Unido'}</Text>
                </View>
                <View style={[s.radio, unit === u && s.radioActive]}>
                  {unit === u && <View style={s.radioDot} />}
                </View>
              </TouchableOpacity>
              {i === 0 && <View style={s.divider} />}
            </View>
          ))}
        </GlassCard>

        <Text style={[s.sectionLabel, { marginTop: 24 }]}>ODÓMETRO ESTIMADO</Text>
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          <TouchableOpacity style={s.optRow} onPress={() => setGhostMileage(!ghostMileage)} activeOpacity={0.7}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={s.optLabel}>Estimación automática</Text>
              <Text style={s.optSub}>
                Calcula el km actual basado en tu promedio semanal entre registros
              </Text>
            </View>
            <View style={[s.toggle, ghostMileage && s.toggleActive]}>
              <View style={[s.toggleThumb, ghostMileage && s.toggleThumbActive]} />
            </View>
          </TouchableOpacity>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.glass, justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text, flex: 1 },
  sectionLabel: { fontSize: 11, fontWeight: '500', color: Colors.text3, letterSpacing: 0.5, marginBottom: 10 },
  optRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18 },
  optLabel: { fontSize: 15, fontWeight: '500', color: Colors.text, marginBottom: 2 },
  optSub: { fontSize: 12, color: Colors.text3, lineHeight: 18 },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginHorizontal: 18 },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: Colors.glassBorder,
    justifyContent: 'center', alignItems: 'center',
  },
  radioActive: { borderColor: Colors.blue },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.blue },
  toggle: {
    width: 48, height: 28, borderRadius: 14,
    backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder,
    padding: 2,
  },
  toggleActive: { backgroundColor: Colors.blueAlpha30, borderColor: Colors.blue },
  toggleThumb: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.text3,
  },
  toggleThumbActive: { backgroundColor: Colors.blue, alignSelf: 'flex-end' },
});
