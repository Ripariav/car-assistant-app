import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, statusColor, statusBgColor } from '../../../src/theme/colors';
import { GlassCard } from '../../../src/components/GlassCard';
import { ProgressBar } from '../../../src/components/ProgressBar';
import { StatusPill } from '../../../src/components/StatusPill';
import { useAppStore } from '../../../src/stores/appStore';
import { itemProgress, itemDisplayString } from '../../../src/types';
import { maintenanceService } from '../../../src/services/maintenance';

function fmt(n: number) {
  return Math.round(n).toLocaleString('es-CO');
}

function fmtDate(iso?: string): string {
  if (!iso) return '—';
  return iso.slice(0, 10);
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value}</Text>
    </View>
  );
}

function CompleteModal({
  visible,
  itemName,
  defaultKm,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  itemName: string;
  defaultKm: number;
  onConfirm: (km: number, date: string) => Promise<void>;
  onClose: () => void;
}) {
  const [km, setKm] = useState(String(defaultKm));
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    const kmNum = parseInt(km.replace(/\./g, '').replace(/,/g, ''), 10);
    if (isNaN(kmNum) || kmNum <= 0) {
      Alert.alert('Kilómetros inválidos', 'Ingresa un odómetro válido.');
      return;
    }
    setLoading(true);
    try {
      await onConfirm(kmNum, date);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={m.overlay}>
          <View style={m.sheet}>
            <View style={m.handle} />
            <Text style={m.title}>Registrar servicio</Text>
            <Text style={m.sub}>{itemName}</Text>

            <Text style={m.label}>Odómetro actual (km)</Text>
            <TextInput
              style={m.input}
              value={km}
              onChangeText={setKm}
              keyboardType="numeric"
              placeholderTextColor={Colors.text3}
              placeholder="Ej: 85000"
            />

            <Text style={[m.label, { marginTop: 14 }]}>Fecha del servicio</Text>
            <TextInput
              style={m.input}
              value={date}
              onChangeText={setDate}
              placeholder="AAAA-MM-DD"
              placeholderTextColor={Colors.text3}
              keyboardType="numbers-and-punctuation"
            />

            <View style={m.btnRow}>
              <TouchableOpacity style={m.cancelBtn} onPress={onClose} disabled={loading}>
                <Text style={m.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={m.confirmBtn} onPress={handleConfirm} disabled={loading}>
                {loading
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={m.confirmText}>Confirmar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function MaintenanceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);

  const { vehicles, maintenanceItems, activeVehicleIndex, updateMaintenanceItems } = useAppStore();

  // Find the item across all vehicles
  let foundItem = maintenanceItems[activeVehicleIndex]?.find((i) => i.id === itemId);
  let vehicleIdx = activeVehicleIndex;
  if (!foundItem) {
    for (let vi = 0; vi < maintenanceItems.length; vi++) {
      const found = maintenanceItems[vi]?.find((i) => i.id === itemId);
      if (found) { foundItem = found; vehicleIdx = vi; break; }
    }
  }

  const [modalVisible, setModalVisible] = useState(false);
  const [localItem, setLocalItem] = useState(foundItem);

  if (!localItem) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={s.center}>
          <Text style={s.notFound}>Ítem no encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  const vehicle = vehicles[vehicleIdx];
  const currentKm = vehicle ? Math.round(
    vehicle.currentKm +
    (Date.now() - new Date(vehicle.lastCheckinDate).getTime()) /
    (1000 * 60 * 60 * 24 * 7) *
    vehicle.weeklyKm
  ) : 0;

  const color = statusColor(localItem.healthStatus);
  const iconBg = statusBgColor(localItem.healthStatus);
  const progress = itemProgress(localItem);

  async function handleComplete(km: number, date: string) {
    const updated = await maintenanceService.completeService(localItem!.id, {
      lastKm: km,
      lastDate: date,
    });
    setLocalItem(updated);
    const newItems = maintenanceItems[vehicleIdx].map((i) =>
      i.id === updated.id ? updated : i,
    );
    updateMaintenanceItems(vehicleIdx, newItems);
    setModalVisible(false);
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={s.hero}>
          <View style={[s.heroIcon, { backgroundColor: iconBg }]}>
            <Text style={{ fontSize: 36 }}>{localItem.emoji}</Text>
          </View>
          <Text style={s.heroName}>{localItem.name}</Text>
          <StatusPill status={localItem.healthStatus} />
          <Text style={[s.heroStatus, { color }]}>{itemDisplayString(localItem)}</Text>
        </View>

        {/* Progress */}
        <GlassCard style={s.progressCard}>
          <View style={s.progressHeader}>
            <Text style={s.progressLabel}>Desgaste estimado</Text>
            <Text style={[s.progressPct, { color }]}>{Math.round(progress * 100)}%</Text>
          </View>
          <ProgressBar progress={progress} color={color} height={8} />
        </GlassCard>

        {/* Info */}
        <GlassCard style={s.infoCard}>
          <InfoRow label="Último servicio" value={fmtDate(localItem.lastDate)} />
          <View style={s.divider} />
          <InfoRow
            label="Km en el servicio"
            value={localItem.lastKm != null ? `${fmt(localItem.lastKm)} km` : '—'}
          />
          <View style={s.divider} />
          {localItem.intervalKm != null && (
            <>
              <InfoRow label="Intervalo" value={`${fmt(localItem.intervalKm)} km`} />
              <View style={s.divider} />
            </>
          )}
          {localItem.intervalDays != null && (
            <>
              <InfoRow label="Intervalo tiempo" value={`${localItem.intervalDays} días`} />
              <View style={s.divider} />
            </>
          )}
          <InfoRow label="Km actuales (est.)" value={`${fmt(currentKm)} km`} />
          {localItem.notes ? (
            <>
              <View style={s.divider} />
              <InfoRow label="Notas" value={localItem.notes} />
            </>
          ) : null}
        </GlassCard>

        {/* CTA */}
        <TouchableOpacity
          style={s.ctaBtn}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={s.ctaText}>Marcar como hecho</Text>
        </TouchableOpacity>

        <View style={{ height: 60 }} />
      </ScrollView>

      <CompleteModal
        visible={modalVisible}
        itemName={localItem.name}
        defaultKm={currentKm}
        onConfirm={handleComplete}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 8 },
  header: { marginBottom: 8 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.glass,
    justifyContent: 'center', alignItems: 'center',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
  notFound: { fontSize: 16, color: Colors.text2 },
  hero: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  heroIcon: {
    width: 80, height: 80, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center', marginBottom: 4,
  },
  heroName: { fontSize: 22, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  heroStatus: { fontSize: 14, fontWeight: '500', marginTop: 2 },
  progressCard: { padding: 18, marginBottom: 12 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2 },
  progressPct: { fontSize: 13, fontWeight: '700' },
  infoCard: { padding: 0, marginBottom: 20, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 18 },
  infoLabel: { fontSize: 14, color: Colors.text2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: Colors.text, textAlign: 'right', flex: 1, marginLeft: 16 },
  divider: { height: 1, backgroundColor: Colors.glassBorder },
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: Colors.blue, borderRadius: 14,
    paddingVertical: 16,
  },
  ctaText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.sheet, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingTop: 0,
    borderTopWidth: 1, borderColor: Colors.blueAlpha30,
  },
  handle: {
    width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2, alignSelf: 'center', marginVertical: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  sub: { fontSize: 13, color: Colors.text2, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  input: {
    backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
    fontSize: 16, color: Colors.text,
  },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 24, marginBottom: Platform.OS === 'ios' ? 8 : 0 },
  cancelBtn: {
    flex: 1, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 12, paddingVertical: 13, alignItems: 'center',
  },
  cancelText: { fontSize: 14, color: Colors.text2 },
  confirmBtn: {
    flex: 2, backgroundColor: Colors.blue,
    borderRadius: 12, paddingVertical: 13, alignItems: 'center',
  },
  confirmText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
