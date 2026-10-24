import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { PrimaryButton } from '../../src/components/Buttons';
import { AppInput } from '../../src/components/AppInput';
import { useAppStore } from '../../src/stores/appStore';
import { kMaintenanceItems, type SurveyEntry } from '../../src/types';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function DatePickerModal({
  visible,
  initial,
  onSelect,
  onClose,
}: {
  visible: boolean;
  initial?: string;
  onSelect: (iso: string) => void;
  onClose: () => void;
}) {
  const now = new Date();
  const [year, setYear] = useState(initial ? new Date(initial).getFullYear() : now.getFullYear());
  const [month, setMonth] = useState(initial ? new Date(initial).getMonth() + 1 : now.getMonth() + 1);
  const [day, setDay] = useState(initial ? new Date(initial).getDate() : now.getDate());

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const years = Array.from({ length: 26 }, (_, i) => now.getFullYear() - i);
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  function confirm() {
    const d = Math.min(day, daysInMonth);
    const iso = new Date(year, month - 1, d).toISOString();
    onSelect(iso);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={dp.overlay}>
        <View style={dp.sheet}>
          <View style={dp.handle} />
          <Text style={dp.title}>Selecciona fecha</Text>

          <View style={dp.row}>
            <View style={dp.col}>
              <Text style={dp.colLabel}>Día</Text>
              <ScrollView style={dp.scroll}>
                {days.map((d) => (
                  <TouchableOpacity key={d} style={[dp.item, d === day && dp.itemActive]} onPress={() => setDay(d)}>
                    <Text style={[dp.itemText, d === day && dp.itemTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={dp.col}>
              <Text style={dp.colLabel}>Mes</Text>
              <ScrollView style={dp.scroll}>
                {months.map((m, i) => (
                  <TouchableOpacity key={m} style={[dp.item, i + 1 === month && dp.itemActive]} onPress={() => setMonth(i + 1)}>
                    <Text style={[dp.itemText, i + 1 === month && dp.itemTextActive]}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={dp.col}>
              <Text style={dp.colLabel}>Año</Text>
              <ScrollView style={dp.scroll}>
                {years.map((y) => (
                  <TouchableOpacity key={y} style={[dp.item, y === year && dp.itemActive]} onPress={() => setYear(y)}>
                    <Text style={[dp.itemText, y === year && dp.itemTextActive]}>{y}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <PrimaryButton label="Confirmar" onPress={confirm} style={{ marginTop: 16 }} />
          <TouchableOpacity onPress={onClose} style={dp.cancel}>
            <Text style={dp.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function SurveyScreen() {
  const router = useRouter();
  const { pendingSurvey, setPendingSurvey, finishVehicleSetup } = useAppStore();
  const [data, setData] = useState<Record<string, SurveyEntry>>({ ...pendingSurvey });
  const [openId, setOpenId] = useState<string | null>(null);
  const [datePicking, setDatePicking] = useState<string | null>(null);

  const filledCount = Object.values(data).filter((e) => e.lastDate != null).length;

  function update(id: string, patch: Partial<SurveyEntry>) {
    const next = { ...data, [id]: { ...(data[id] ?? {}), ...patch } };
    setData(next);
    setPendingSurvey(next);
  }

  async function finish() {
    await finishVehicleSetup();
    router.replace('/(app)/');
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Text style={{ fontSize: 22 }}>🔧</Text>
          </View>
          <View>
            <Text style={styles.title}>Últimos servicios</Text>
            <Text style={styles.stepLabel}>
              Paso 3 de 3 · {filledCount}/{kMaintenanceItems.length} completados
            </Text>
          </View>
        </View>

        {/* Progress */}
        <View style={styles.progressRow}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.progressBar, styles.progressActive]} />
          ))}
        </View>

        <Text style={styles.desc}>
          ¿Cuándo fue el último servicio de cada ítem? Ingresa lo que recuerdes, omite el resto.
        </Text>

        {kMaintenanceItems.map((item, i) => {
          const entry = data[item.id];
          const isDone = !!entry?.lastDate;
          const isOpen = openId === item.id;

          return (
            <View
              key={item.id}
              style={[
                styles.card,
                isDone && styles.cardDone,
                i < kMaintenanceItems.length - 1 && { marginBottom: 10 },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => setOpenId(isOpen ? null : item.id)}
                activeOpacity={0.8}
              >
                <View style={styles.emojiBox}>
                  <Text style={styles.emoji}>{item.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={[styles.itemSub, isDone && { color: Colors.green }]}>
                    {isDone ? `Último: ${formatDate(entry!.lastDate!)}` : 'Toca para agregar'}
                  </Text>
                </View>
                {isDone && <Ionicons name="checkmark-circle-outline" size={18} color={Colors.green} />}
                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-forward'}
                  size={16}
                  color={isDone ? Colors.green : Colors.text3}
                  style={{ marginLeft: 4 }}
                />
              </TouchableOpacity>

              {isOpen && (
                <View style={styles.expanded}>
                  <View style={styles.divider} />
                  <Text style={styles.fieldLabel}>Fecha del último servicio</Text>
                  <TouchableOpacity
                    style={styles.dateBox}
                    onPress={() => setDatePicking(item.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={entry?.lastDate ? styles.dateText : styles.datePlaceholder}>
                      {entry?.lastDate ? formatDate(entry.lastDate) : 'Toca para seleccionar fecha'}
                    </Text>
                    <Ionicons name="calendar-outline" size={16} color={Colors.blue} />
                  </TouchableOpacity>

                  <Text style={[styles.fieldLabel, { marginTop: 12 }]}>
                    Odómetro en el servicio (opcional)
                  </Text>
                  <AppInput
                    value={entry?.lastKm != null ? String(entry.lastKm) : ''}
                    onChangeText={(t) => update(item.id, { lastDate: entry?.lastDate, lastKm: parseFloat(t) || undefined })}
                    placeholder="ej. 48000"
                    keyboardType="number-pad"
                  />
                </View>
              )}
            </View>
          );
        })}

        <PrimaryButton
          label={filledCount === 0 ? 'Omitir por ahora' : `Continuar con ${filledCount} ítem${filledCount !== 1 ? 's' : ''}`}
          onPress={finish}
          style={{ marginTop: 24, marginBottom: 40 }}
        />
      </ScrollView>

      {datePicking && (
        <DatePickerModal
          visible
          initial={data[datePicking]?.lastDate}
          onSelect={(iso) => update(datePicking, { lastDate: iso, lastKm: data[datePicking]?.lastKm })}
          onClose={() => setDatePicking(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  iconBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha30,
    justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text },
  stepLabel: { fontSize: 13, color: Colors.text2 },
  progressRow: { flexDirection: 'row', gap: 4, marginBottom: 20 },
  progressBar: { flex: 1, height: 3, borderRadius: 2 },
  progressActive: { backgroundColor: Colors.blue },
  desc: { fontSize: 14, color: Colors.text2, marginBottom: 20, lineHeight: 22 },
  card: {
    backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 16, overflow: 'hidden',
  },
  cardDone: { borderColor: 'rgba(46,204,113,0.2)' },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
  },
  emojiBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.blueAlpha10, justifyContent: 'center', alignItems: 'center',
  },
  emoji: { fontSize: 18 },
  itemName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  itemSub: { fontSize: 12, color: Colors.text3, marginTop: 2 },
  expanded: { padding: 14, paddingTop: 0 },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  dateBox: {
    backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  dateText: { fontSize: 15, color: Colors.text },
  datePlaceholder: { fontSize: 15, color: Colors.text3 },
});

const dp = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.sheet, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, paddingTop: 0,
    borderTopWidth: 1, borderColor: Colors.blueAlpha30,
  },
  handle: {
    width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2, alignSelf: 'center', marginVertical: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  colLabel: { fontSize: 12, color: Colors.text2, marginBottom: 8, textAlign: 'center' },
  scroll: { height: 200 },
  item: { paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  itemActive: { backgroundColor: Colors.blueAlpha20 },
  itemText: { fontSize: 15, color: Colors.text2 },
  itemTextActive: { color: Colors.blue, fontWeight: '700' },
  cancel: { paddingVertical: 12, alignItems: 'center', marginTop: 4 },
  cancelText: { color: Colors.text2, fontSize: 14 },
});
