import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Colors } from '../theme/colors';
import { GlassCard } from './GlassCard';
import { PrimaryButton, GhostButton } from './Buttons';
import { AppInput } from './AppInput';
import type { VehicleData } from '../types';
import { vehicleEstimatedKm } from '../types';

function fmtKm(n: number): string {
  return Math.round(n).toLocaleString('es-CO');
}

interface Props {
  visible: boolean;
  vehicleData: VehicleData;
  onSave: (km: number) => void;
  onClose: () => void;
}

export function CheckinModal({ visible, vehicleData, onSave, onClose }: Props) {
  const estimate = vehicleEstimatedKm(vehicleData);
  const [input, setInput] = useState('');

  const parsed = parseFloat(input);
  const hasLargeVariance = !isNaN(parsed) && Math.abs(parsed - estimate) > 500;

  function handleSave() {
    if (!isNaN(parsed)) {
      onSave(parsed);
      setInput('');
      onClose();
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheet}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.iconBox}>
              <Text style={{ fontSize: 22 }}>🔄</Text>
            </View>
            <View>
              <Text style={styles.title}>Registro semanal</Text>
              <Text style={styles.subtitle}>Actualiza la lectura de tu odómetro</Text>
            </View>
          </View>

          <GlassCard style={styles.estimateCard}>
            <Text style={styles.estimateLabel}>Nuestra estimación</Text>
            <Text style={styles.estimateValue}>{fmtKm(estimate)}</Text>
            <Text style={styles.estimateSub}>
              Basado en {vehicleData.weeklyKm.toFixed(0)} km/semana
            </Text>
          </GlassCard>

          <Text style={styles.fieldLabel}>Lectura real del odómetro</Text>
          <AppInput
            value={input}
            onChangeText={setInput}
            placeholder={String(Math.round(estimate))}
            keyboardType="number-pad"
            style={styles.kmInput}
          />

          {hasLargeVariance && (
            <View style={styles.warningRow}>
              <Text style={styles.warningText}>
                ⚠ Gran diferencia con la estimación — ajustaremos tu patrón semanal.
              </Text>
            </View>
          )}

          <PrimaryButton
            label="Guardar lectura"
            onPress={handleSave}
            disabled={!input.trim()}
            style={{ marginTop: 24 }}
          />
          <GhostButton label="Recordarme después" onPress={onClose} />
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: Colors.sheet,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingTop: 0,
    borderTopWidth: 1,
    borderColor: Colors.blueAlpha30,
  },
  handle: {
    width: 40, height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2, alignSelf: 'center', marginVertical: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  iconBox: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha40,
    justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 13, color: Colors.text2 },
  estimateCard: { padding: 20, alignItems: 'center', marginBottom: 20 },
  estimateLabel: { fontSize: 12, color: Colors.text3, marginBottom: 4 },
  estimateValue: { fontSize: 28, fontWeight: '700', color: Colors.blue, opacity: 0.5 },
  estimateSub: { fontSize: 11, color: Colors.text3, marginTop: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  kmInput: { textAlign: 'center', fontSize: 20, fontWeight: '600' },
  warningRow: { marginTop: 8 },
  warningText: { fontSize: 12, color: Colors.amber, lineHeight: 18 },
});
