import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, statusColor, statusBgColor, statusBorderColor } from '../../src/theme/colors';
import { GlassCard } from '../../src/components/GlassCard';
import { StatusPill } from '../../src/components/StatusPill';
import { ProgressBar } from '../../src/components/ProgressBar';
import { useAppStore } from '../../src/stores/appStore';
import {
  type BackendMaintenanceItem,
  type MaintenanceStatus,
  type SurveyEntry,
  itemProgress,
  kMaintenanceItems,
} from '../../src/types';
import { maintenanceService } from '../../src/services/maintenance';

const STATUS_ORDER: MaintenanceStatus[] = ['overdue', 'soon', 'unknown', 'ok'];
const GROUP_LABELS: Record<MaintenanceStatus, string> = {
  overdue: 'Vencido',
  soon: 'Próximo',
  unknown: 'Sin datos',
  ok: 'Al día',
};

// ── Quick setup modal ──────────────────────────────────────────────────────────

interface SurveyRow {
  id: string;
  name: string;
  icon: string;
  lastKm: string;
  lastDate: string;
  included: boolean;
}

function QuickSurveyModal({
  visible,
  currentKm,
  onConfirm,
  onClose,
}: {
  visible: boolean;
  currentKm: number;
  onConfirm: (survey: Record<string, SurveyEntry>) => Promise<void>;
  onClose: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [rows, setRows] = useState<SurveyRow[]>(
    kMaintenanceItems.map((item) => ({
      id: item.id,
      name: item.name,
      icon: item.icon,
      lastKm: String(currentKm),
      lastDate: today,
      included: false,
    })),
  );
  const [saving, setSaving] = useState(false);

  function toggleRow(id: string) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, included: !r.included } : r)),
    );
  }

  function updateRow(id: string, field: 'lastKm' | 'lastDate', value: string) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  }

  async function handleConfirm() {
    const survey: Record<string, SurveyEntry> = {};
    for (const row of rows) {
      if (!row.included) continue;
      const km = parseInt(row.lastKm.replace(/\D/g, ''), 10);
      survey[row.id] = {
        lastKm: isNaN(km) ? undefined : km,
        lastDate: row.lastDate || undefined,
      };
    }
    setSaving(true);
    try {
      await onConfirm(survey);
    } finally {
      setSaving(false);
    }
  }

  const anySelected = rows.some((r) => r.included);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={qs.overlay}>
        <KeyboardAvoidingView
          style={{ flex: 1, justifyContent: 'flex-end' }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={qs.sheet}>
            <View style={qs.handle} />
            <Text style={qs.title}>Estado inicial de mantenimiento</Text>
            <Text style={qs.sub}>
              Selecciona los servicios que ya realizaste e ingresa cuándo fue el último.
            </Text>

            <FlatList
              data={rows}
              keyExtractor={(r) => r.id}
              style={{ maxHeight: 420 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item: row }) => (
                <View style={qs.rowWrap}>
                  <TouchableOpacity
                    style={qs.rowHeader}
                    onPress={() => toggleRow(row.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[qs.check, row.included && qs.checkActive]}>
                      {row.included && (
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      )}
                    </View>
                    <Text style={{ fontSize: 18, marginHorizontal: 10 }}>{row.icon}</Text>
                    <Text style={[qs.rowName, row.included && { color: Colors.text }]}>
                      {row.name}
                    </Text>
                  </TouchableOpacity>

                  {row.included && (
                    <View style={qs.inputs}>
                      <View style={qs.inputWrap}>
                        <Text style={qs.inputLabel}>Km</Text>
                        <TextInput
                          style={qs.input}
                          value={row.lastKm}
                          onChangeText={(v) => updateRow(row.id, 'lastKm', v)}
                          keyboardType="numeric"
                          placeholderTextColor={Colors.text3}
                        />
                      </View>
                      <View style={[qs.inputWrap, { flex: 1.4 }]}>
                        <Text style={qs.inputLabel}>Fecha (AAAA-MM-DD)</Text>
                        <TextInput
                          style={qs.input}
                          value={row.lastDate}
                          onChangeText={(v) => updateRow(row.id, 'lastDate', v)}
                          placeholderTextColor={Colors.text3}
                          keyboardType="numbers-and-punctuation"
                        />
                      </View>
                    </View>
                  )}
                </View>
              )}
            />

            <View style={qs.btnRow}>
              <TouchableOpacity style={qs.cancelBtn} onPress={onClose} disabled={saving}>
                <Text style={qs.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[qs.confirmBtn, !anySelected && qs.confirmDisabled]}
                onPress={handleConfirm}
                disabled={saving || !anySelected}
              >
                {saving
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={qs.confirmText}>Guardar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ── Row component ──────────────────────────────────────────────────────────────

function MaintenanceListRow({ item }: { item: BackendMaintenanceItem }) {
  const router = useRouter();
  const color = statusColor(item.healthStatus);
  const iconBg = statusBgColor(item.healthStatus);
  const border = statusBorderColor(item.healthStatus);

  const kmText = (() => {
    if (item.healthStatus === 'overdue' && item.kmUntilDue != null)
      return `-${Math.abs(item.kmUntilDue).toFixed(0)} km`;
    if (item.kmUntilDue != null && item.kmUntilDue > 0)
      return `${item.kmUntilDue.toFixed(0)} km`;
    if (item.daysUntilDue != null) return `${item.daysUntilDue} d`;
    return '—';
  })();

  return (
    <TouchableOpacity onPress={() => router.push(`/(app)/maintenance/${item.id}`)} activeOpacity={0.8}>
      <GlassCard style={styles.row} borderColor={border}>
        <View style={[styles.icon, { backgroundColor: iconBg }]}>
          <Text style={{ fontSize: 18 }}>{item.emoji}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={styles.rowTitle}>
            <Text style={styles.rowName}>{item.name}</Text>
            <Text style={[styles.rowKm, { color }]}>{kmText}</Text>
          </View>
          <ProgressBar progress={itemProgress(item)} color={color} height={4} />
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.text3} style={{ marginLeft: 8 }} />
      </GlassCard>
    </TouchableOpacity>
  );
}

// ── Screen ─────────────────────────────────────────────────────────────────────

export default function MaintenanceScreen() {
  const { vehicles, maintenanceItems, activeVehicleIndex, updateMaintenanceItems } = useAppStore();
  const items = maintenanceItems[activeVehicleIndex] ?? [];
  const vehicle = vehicles[activeVehicleIndex];
  const [surveyVisible, setSurveyVisible] = useState(false);

  const currentKm = vehicle
    ? Math.round(
        vehicle.currentKm +
          ((Date.now() - new Date(vehicle.lastCheckinDate).getTime()) /
            (1000 * 60 * 60 * 24 * 7)) *
            vehicle.weeklyKm,
      )
    : 0;

  const groups = STATUS_ORDER.map((status) => ({
    status,
    label: GROUP_LABELS[status],
    items: items.filter((i) => i.healthStatus === status),
  })).filter((g) => g.items.length > 0);

  async function handleSurveyConfirm(survey: Record<string, import('../../src/types').SurveyEntry>) {
    if (!vehicle?.backendId) {
      Alert.alert('Error', 'Vehículo sin ID de backend. Recarga la app.');
      return;
    }
    try {
      // 1. Guarda los datos del survey en el backend
      await maintenanceService.bulkSurvey(vehicle.backendId, survey);
      // 2. Trae TODOS los ítems frescos del backend (incluyendo los que no estaban en el survey)
      const fresh = await maintenanceService.fetchItems(vehicle.backendId);
      // 3. Actualiza el store directamente
      updateMaintenanceItems(activeVehicleIndex, fresh);
      setSurveyVisible(false);
    } catch (err) {
      Alert.alert('Error al guardar', `Detalle: ${String(err)}`);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Mantenimiento</Text>
            <Text style={styles.sub}>Programa completo de tu vehículo</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setSurveyVisible(true)}>
            <Ionicons name="add" size={20} color={Colors.blue} />
          </TouchableOpacity>
        </View>

        {items.length === 0 ? (
          <GlassCard style={styles.empty}>
            <Text style={{ fontSize: 36 }}>🔧</Text>
            <Text style={styles.emptyTitle}>Sin servicios registrados</Text>
            <Text style={styles.emptySub}>
              Registra el último mantenimiento de tu vehículo para que CarInspector
              pueda alertarte a tiempo.
            </Text>
            <TouchableOpacity
              style={styles.setupBtn}
              onPress={() => setSurveyVisible(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="construct-outline" size={16} color="#fff" />
              <Text style={styles.setupBtnText}>Registrar estado inicial</Text>
            </TouchableOpacity>
          </GlassCard>
        ) : (
          groups.map((group) => (
            <View key={group.status} style={styles.group}>
              <View style={styles.groupHeader}>
                <StatusPill status={group.status} />
                <Text style={styles.groupCount}>
                  {group.items.length} ítem{group.items.length !== 1 ? 's' : ''}
                </Text>
              </View>
              {group.items.map((item) => (
                <View key={item.id} style={{ marginBottom: 8 }}>
                  <MaintenanceListRow item={item} />
                </View>
              ))}
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <QuickSurveyModal
        visible={surveyVisible}
        currentKm={currentKm}
        onConfirm={handleSurveyConfirm}
        onClose={() => setSurveyVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  sub: { fontSize: 13, color: Colors.text2 },
  addBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha30,
    justifyContent: 'center', alignItems: 'center', marginTop: 4,
  },
  empty: { padding: 32, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.text2, textAlign: 'center', lineHeight: 20 },
  setupBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.blue, borderRadius: 12,
    paddingVertical: 12, paddingHorizontal: 20, marginTop: 8,
  },
  setupBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  group: { marginBottom: 16 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  groupCount: { fontSize: 12, color: Colors.text2 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  icon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  rowTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  rowName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  rowKm: { fontSize: 12, fontWeight: '600' },
});

const qs = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    backgroundColor: Colors.sheet,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingTop: 0,
    borderTopWidth: 1, borderColor: Colors.blueAlpha30,
    maxHeight: '90%',
  },
  handle: {
    width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2, alignSelf: 'center', marginVertical: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  sub: { fontSize: 13, color: Colors.text2, marginBottom: 16, lineHeight: 20 },
  rowWrap: {
    marginBottom: 4,
    borderBottomWidth: 1, borderColor: Colors.glassBorder,
    paddingBottom: 8,
  },
  rowHeader: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  check: {
    width: 24, height: 24, borderRadius: 6,
    borderWidth: 1.5, borderColor: Colors.glassBorder,
    justifyContent: 'center', alignItems: 'center',
  },
  checkActive: { backgroundColor: Colors.blue, borderColor: Colors.blue },
  rowName: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.text3 },
  inputs: { flexDirection: 'row', gap: 10, paddingLeft: 44, paddingBottom: 6 },
  inputWrap: { flex: 1 },
  inputLabel: { fontSize: 11, color: Colors.text3, marginBottom: 4 },
  input: {
    backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8,
    fontSize: 14, color: Colors.text,
  },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: Platform.OS === 'ios' ? 8 : 0 },
  cancelBtn: {
    flex: 1, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 12, paddingVertical: 13, alignItems: 'center',
  },
  cancelText: { fontSize: 14, color: Colors.text2 },
  confirmBtn: {
    flex: 2, backgroundColor: Colors.blue,
    borderRadius: 12, paddingVertical: 13, alignItems: 'center',
  },
  confirmDisabled: { opacity: 0.4 },
  confirmText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
