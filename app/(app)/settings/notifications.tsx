import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../../src/theme/colors';
import { GlassCard } from '../../../src/components/GlassCard';

interface ToggleItem {
  key: string;
  label: string;
  sub: string;
}

const ITEMS: ToggleItem[] = [
  { key: 'overdue', label: 'Alertas de vencimiento', sub: 'Notificación cuando un servicio está vencido' },
  { key: 'soon', label: 'Próximos servicios', sub: 'Aviso cuando faltan 500 km o 7 días' },
  { key: 'weekly', label: 'Recordatorio semanal', sub: 'Para registrar tu odómetro cada semana' },
  { key: 'push', label: 'Notificaciones push', sub: 'Recibe alertas en tu dispositivo' },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    overdue: true,
    soon: true,
    weekly: false,
    push: true,
  });

  function toggle(key: string) {
    setEnabled((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Notificaciones</Text>
        </View>

        <Text style={s.sub}>Controla qué alertas quieres recibir de CarInspector.</Text>

        <GlassCard style={{ overflow: 'hidden', padding: 0 }}>
          {ITEMS.map((item, i) => (
            <View key={item.key}>
              <View style={s.row}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={s.rowLabel}>{item.label}</Text>
                  <Text style={s.rowSub}>{item.sub}</Text>
                </View>
                <Switch
                  value={enabled[item.key]}
                  onValueChange={() => toggle(item.key)}
                  trackColor={{ false: Colors.glass, true: Colors.blueAlpha40 }}
                  thumbColor={enabled[item.key] ? Colors.blue : Colors.text3}
                />
              </View>
              {i < ITEMS.length - 1 && <View style={s.divider} />}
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
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18 },
  rowLabel: { fontSize: 15, fontWeight: '500', color: Colors.text, marginBottom: 2 },
  rowSub: { fontSize: 12, color: Colors.text3, lineHeight: 18 },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginHorizontal: 18 },
});
