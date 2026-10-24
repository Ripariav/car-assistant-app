import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../../src/theme/colors';
import { GlassCard } from '../../../src/components/GlassCard';
import { useAppStore } from '../../../src/stores/appStore';
import { vehicleDisplayName } from '../../../src/types';

const OPTIONS = [
  { key: 'maintenance', label: 'Historial de mantenimiento', icon: '🔧', sub: 'Todos los servicios registrados por vehículo' },
  { key: 'mileage', label: 'Registro de odómetro', icon: '📍', sub: 'Historial completo de kilometraje semanal' },
  { key: 'full', label: 'Exportación completa', icon: '📦', sub: 'Todo en un solo archivo JSON' },
];

export default function ExportScreen() {
  const router = useRouter();
  const { vehicles, maintenanceItems } = useAppStore();
  const [exporting, setExporting] = useState<string | null>(null);

  async function handleExport(key: string) {
    setExporting(key);
    await new Promise((r) => setTimeout(r, 1200)); // simulate
    setExporting(null);
    Alert.alert('Exportación lista', 'Los datos se han copiado al portapapeles.');
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Exportar datos</Text>
        </View>

        <Text style={s.sub}>Descarga o comparte la información de tus vehículos.</Text>

        {vehicles.length > 0 && (
          <>
            <Text style={s.sectionLabel}>VEHÍCULOS</Text>
            {vehicles.map((v, i) => (
              <GlassCard key={i} style={s.vehicleRow}>
                <Ionicons name="car-outline" size={18} color={Colors.blue} />
                <Text style={s.vehicleName}>{vehicleDisplayName(v)}</Text>
                <Text style={s.vehicleCount}>{maintenanceItems[i]?.length ?? 0} servicios</Text>
              </GlassCard>
            ))}
          </>
        )}

        <Text style={[s.sectionLabel, { marginTop: 20 }]}>FORMATO</Text>
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          {OPTIONS.map((opt, i) => (
            <View key={opt.key}>
              <TouchableOpacity
                style={s.optRow}
                onPress={() => handleExport(opt.key)}
                activeOpacity={0.7}
                disabled={exporting !== null}
              >
                <Text style={{ fontSize: 22 }}>{opt.icon}</Text>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={s.optLabel}>{opt.label}</Text>
                  <Text style={s.optSub}>{opt.sub}</Text>
                </View>
                {exporting === opt.key
                  ? <ActivityIndicator size="small" color={Colors.blue} />
                  : <Ionicons name="download-outline" size={18} color={Colors.blue} />}
              </TouchableOpacity>
              {i < OPTIONS.length - 1 && <View style={s.divider} />}
            </View>
          ))}
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.glass, justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 13, color: Colors.text2, marginBottom: 20, lineHeight: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '500', color: Colors.text3, letterSpacing: 0.5, marginBottom: 10 },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 8 },
  vehicleName: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.text },
  vehicleCount: { fontSize: 12, color: Colors.text3 },
  optRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18 },
  optLabel: { fontSize: 15, fontWeight: '500', color: Colors.text, marginBottom: 2 },
  optSub: { fontSize: 12, color: Colors.text3, lineHeight: 18 },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginHorizontal: 18 },
});
