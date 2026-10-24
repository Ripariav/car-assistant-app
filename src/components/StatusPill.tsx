import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { MaintenanceStatus } from '../types';
import { Colors, statusColor, statusBgColor } from '../theme/colors';

interface Props {
  status: MaintenanceStatus;
}

const labels: Record<MaintenanceStatus, string> = {
  ok: 'Al día',
  soon: 'Pronto',
  overdue: 'Vencido',
  unknown: 'Sin datos',
};

export function StatusPill({ status }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: statusBgColor(status) }]}>
      <View style={[styles.dot, { backgroundColor: statusColor(status) }]} />
      <Text style={[styles.label, { color: statusColor(status) }]}>{labels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
