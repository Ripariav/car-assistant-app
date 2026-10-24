import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, statusColor, statusBgColor, statusBorderColor } from '../../src/theme/colors';
import { GlassCard } from '../../src/components/GlassCard';
import { StatusPill } from '../../src/components/StatusPill';
import { ProgressBar } from '../../src/components/ProgressBar';
import { CheckinModal } from '../../src/components/CheckinModal';
import { useAppStore } from '../../src/stores/appStore';
import {
  vehicleDisplayName,
  vehicleEstimatedKm,
  vehicleDaysSinceCheckin,
  vehicleKmAddedSinceCheckin,
  itemProgress,
  itemDisplayString,
  type VehicleData,
  type BackendMaintenanceItem,
} from '../../src/types';
import { vehicleService } from '../../src/services/vehicles';
import { maintenanceService } from '../../src/services/maintenance';
import { VehicleModel3D } from '../../src/components/VehicleModel3D';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function fmtKm(n: number): string {
  return Math.round(n).toLocaleString('es-CO');
}

function VehicleCard({
  vehicle,
  items,
  isActive,
  onCheckin,
  onShowHistory,
}: {
  vehicle: VehicleData;
  items: BackendMaintenanceItem[];
  isActive: boolean;
  onCheckin: () => void;
  onShowHistory: () => void;
}) {
  const estKm = vehicleEstimatedKm(vehicle);
  const daysSince = vehicleDaysSinceCheckin(vehicle);
  const kmAdded = vehicleKmAddedSinceCheckin(vehicle);
  const overdueCount = items.filter((i) => i.healthStatus === 'overdue').length;
  const soonCount = items.filter((i) => i.healthStatus === 'soon').length;

  return (
    <GlassCard glow style={styles.vehicleCard}>
      <VehicleModel3D vehicleData={vehicle} height={120} />
      <View style={styles.vehicleCardInner}>
        {/* Title row */}
        <View style={styles.vehicleTitleRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.vehicleLabel}>TU VEHÍCULO</Text>
            <Text style={styles.vehicleName}>{vehicleDisplayName(vehicle)}</Text>
            {vehicle.nickname ? (
              <Text style={styles.vehicleSub}>
                {vehicle.year} {vehicle.brand} {vehicle.model}
              </Text>
            ) : null}
          </View>
          {vehicle.plate ? (
            <View style={styles.plateBadge}>
              <Text style={styles.plateText}>{vehicle.plate.toUpperCase()}</Text>
            </View>
          ) : null}
        </View>

        {/* KM */}
        <TouchableOpacity style={styles.kmRow} onPress={onShowHistory} activeOpacity={0.7}>
          <Text style={styles.kmValue}>{fmtKm(estKm)}</Text>
          <Text style={styles.kmUnit}>km</Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="time-outline" size={13} color={Colors.text3} />
          <Text style={styles.historyLabel}>Historial</Text>
        </TouchableOpacity>
        <Text style={styles.kmHint}>
          Est. actual · último registro hace {daysSince}d · +{kmAdded} km
        </Text>

        {/* Status pills */}
        <View style={styles.pillRow}>
          {overdueCount > 0 && <StatusPill status="overdue" />}
          {soonCount > 0 && <StatusPill status="soon" />}
          {overdueCount === 0 && soonCount === 0 && <StatusPill status="ok" />}
        </View>

        {/* Checkin button */}
        <TouchableOpacity
          style={[styles.checkinBtn, !isActive && styles.checkinBtnDisabled]}
          onPress={isActive ? onCheckin : undefined}
          activeOpacity={0.8}
        >
          <Ionicons name="time-outline" size={14} color={Colors.blue} />
          <Text style={styles.checkinBtnText}>Registro semanal</Text>
        </TouchableOpacity>
      </View>
    </GlassCard>
  );
}

function AddVehicleCard({ onTap }: { onTap: () => void }) {
  return (
    <TouchableOpacity onPress={onTap} activeOpacity={0.8}>
      <GlassCard style={styles.addCard} borderColor={Colors.blueAlpha30}>
        <View style={styles.addCircle}>
          <Ionicons name="add" size={26} color={Colors.blue} />
        </View>
        <Text style={styles.addTitle}>Agregar vehículo</Text>
        <Text style={styles.addSub}>Carro, moto, camioneta…</Text>
      </GlassCard>
    </TouchableOpacity>
  );
}

function HistoryModal({
  visible,
  vehicle,
  onClose,
}: {
  visible: boolean;
  vehicle: VehicleData | null;
  onClose: () => void;
}) {
  if (!vehicle) return null;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={modal.overlay}>
        <View style={modal.sheet}>
          <View style={modal.handle} />
          <View style={modal.titleRow}>
            <Ionicons name="time-outline" size={20} color={Colors.blue} />
            <View style={{ marginLeft: 10 }}>
              <Text style={modal.title}>Historial de odómetro</Text>
              <Text style={modal.sub}>{vehicleDisplayName(vehicle)}</Text>
            </View>
          </View>
          {vehicle.checkinHistory.length === 0 ? (
            <View style={modal.empty}>
              <Text style={{ fontSize: 32 }}>📍</Text>
              <Text style={modal.emptyTitle}>Sin registros aún</Text>
              <Text style={modal.emptySub}>
                Usa "Registro semanal" para empezar a registrar el kilometraje.
              </Text>
            </View>
          ) : (
            <ScrollView style={{ maxHeight: 300 }}>
              {[...vehicle.checkinHistory].reverse().map((rec, i) => (
                <View key={i} style={modal.row}>
                  <View style={[modal.dot, i === 0 && modal.dotActive]} />
                  <Text style={modal.rowDate}>{rec.date.slice(0, 10)}</Text>
                  <Text style={[modal.rowKm, i === 0 && { color: Colors.blue }]}>
                    {fmtKm(rec.km)} km
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const { vehicles, maintenanceItems, activeVehicleIndex, setActiveVehicleIndex, updateVehicle, updateMaintenanceItems } = useAppStore();

  const [checkinVisible, setCheckinVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(activeVehicleIndex);
  const flatRef = useRef<FlatList>(null);

  const activeVehicle = vehicles[currentPage] ?? null;
  const activeItems = maintenanceItems[currentPage] ?? [];
  const totalPages = vehicles.length + 1;

  async function handleCheckin(km: number) {
    const vehicle = activeVehicle;
    if (!vehicle) return;
    const idx = currentPage;
    const record = { date: new Date().toISOString(), km };
    updateVehicle(idx, {
      ...vehicle,
      currentKm: km,
      lastCheckinDate: new Date().toISOString(),
      checkinHistory: [...vehicle.checkinHistory, record],
    });
    if (vehicle.backendId != null) {
      try {
        await vehicleService.checkin(vehicle.backendId, km);
        const updated = await maintenanceService.fetchItems(vehicle.backendId);
        updateMaintenanceItems(idx, updated);
      } catch {}
    }
  }

  const pages = [...vehicles, null]; // null = add card

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Buenos días</Text>
            <Text style={styles.screenTitle}>Inicio</Text>
          </View>
          <TouchableOpacity style={styles.avatarBtn}>
            <Ionicons name="person-outline" size={18} color={Colors.blue} />
          </TouchableOpacity>
        </View>

        {/* Horizontal car cards */}
        <FlatList
          ref={flatRef}
          data={pages}
          horizontal
          pagingEnabled={false}
          snapToInterval={SCREEN_WIDTH - 32}
          snapToAlignment="start"
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => String(i)}
          style={{ marginHorizontal: -24 }}
          contentContainerStyle={{ paddingHorizontal: 24 }}
          onMomentumScrollEnd={(e) => {
            const page = Math.round(e.nativeEvent.contentOffset.x / (SCREEN_WIDTH - 32));
            setCurrentPage(page);
            if (page < vehicles.length) setActiveVehicleIndex(page);
          }}
          renderItem={({ item, index }) => (
            <View style={[styles.cardWrapper, { width: SCREEN_WIDTH - 48 }]}>
              {item === null ? (
                <AddVehicleCard onTap={() => router.push('/onboarding/vehicle')} />
              ) : (
                <VehicleCard
                  vehicle={item}
                  items={maintenanceItems[index] ?? []}
                  isActive={index === currentPage}
                  onCheckin={() => setCheckinVisible(true)}
                  onShowHistory={() => setHistoryVisible(true)}
                />
              )}
            </View>
          )}
        />

        {/* Page dots */}
        <View style={styles.dotsRow}>
          {pages.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => {
                setCurrentPage(i);
                flatRef.current?.scrollToIndex({ index: i, animated: true });
              }}
            >
              <View style={[styles.dot, i === currentPage ? styles.dotActive : styles.dotInactive]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Maintenance preview */}
        {activeVehicle && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Mantenimiento</Text>
              <Text style={styles.sectionLink}>Ver todo</Text>
            </View>

            {activeItems.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Text style={{ fontSize: 36 }}>🔧</Text>
                <Text style={styles.emptyTitle}>¿Todo listo bajo el capó?</Text>
                <Text style={styles.emptySub}>
                  Registra el estado actual de tu vehículo para que CarInspector pueda alertarte a tiempo.
                </Text>
                <TouchableOpacity
                  style={styles.setupBtn}
                  onPress={() => router.navigate('/(app)/maintenance')}
                  activeOpacity={0.85}
                >
                  <Ionicons name="construct-outline" size={15} color="#fff" />
                  <Text style={styles.setupBtnText}>Registrar ahora</Text>
                </TouchableOpacity>
              </GlassCard>
            ) : (
              activeItems.map((item) => (
                <MaintenanceRow key={item.id} item={item} />
              ))
            )}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <CheckinModal
        visible={checkinVisible}
        vehicleData={activeVehicle ?? vehicles[0] ?? { brand: '', model: '', year: 0, plate: '', nickname: '', currentKm: 0, weeklyKm: 200, lastCheckinDate: new Date().toISOString(), checkinHistory: [] }}
        onSave={handleCheckin}
        onClose={() => setCheckinVisible(false)}
      />
      <HistoryModal
        visible={historyVisible}
        vehicle={activeVehicle}
        onClose={() => setHistoryVisible(false)}
      />
    </SafeAreaView>
  );
}

function MaintenanceRow({ item }: { item: BackendMaintenanceItem }) {
  const router = useRouter();
  const color = statusColor(item.healthStatus);
  const iconBg = statusBgColor(item.healthStatus);
  const border = statusBorderColor(item.healthStatus);

  return (
    <TouchableOpacity onPress={() => router.push(`/(app)/maintenance/${item.id}`)} activeOpacity={0.8}>
      <GlassCard style={[styles.mRow, { marginBottom: 10 }]} borderColor={border}>
        <View style={[styles.mIcon, { backgroundColor: iconBg }]}>
          <Text style={{ fontSize: 18 }}>{item.emoji}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={styles.mTitleRow}>
            <Text style={styles.mName}>{item.name}</Text>
            <StatusPill status={item.healthStatus} />
          </View>
          <ProgressBar progress={itemProgress(item)} color={color} height={4} />
          <Text style={styles.mSub}>{itemDisplayString(item)}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.text3} style={{ marginLeft: 8 }} />
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { paddingHorizontal: 24, paddingTop: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 12, color: Colors.text3 },
  screenTitle: { fontSize: 22, fontWeight: '700', color: Colors.text },
  avatarBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1.5, borderColor: Colors.blueAlpha40,
    justifyContent: 'center', alignItems: 'center',
  },
  cardWrapper: { paddingRight: 16 },
  vehicleCard: { padding: 18, minHeight: 280 },
  vehicleCardInner: { gap: 8 },
  vehicleTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  vehicleLabel: { fontSize: 11, color: Colors.text3, fontWeight: '500', letterSpacing: 0.5 },
  vehicleName: { fontSize: 18, fontWeight: '700', color: Colors.text, marginTop: 2 },
  vehicleSub: { fontSize: 12, color: Colors.text3 },
  plateBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
    borderRadius: 6,
  },
  plateText: { fontSize: 13, fontWeight: '600', color: Colors.text, letterSpacing: 1 },
  kmRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  kmValue: { fontSize: 34, fontWeight: '700', color: Colors.blue },
  kmUnit: { fontSize: 14, fontWeight: '500', color: Colors.text2 },
  historyLabel: { fontSize: 11, color: Colors.text3, marginLeft: 2 },
  kmHint: { fontSize: 11, color: Colors.text3 },
  pillRow: { flexDirection: 'row', gap: 8 },
  checkinBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 10, borderRadius: 10,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha40,
  },
  checkinBtnDisabled: { opacity: 0.4 },
  checkinBtnText: { fontSize: 13, fontWeight: '600', color: Colors.blue },
  addCard: { padding: 20, minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 14 },
  addCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha30,
    justifyContent: 'center', alignItems: 'center',
  },
  addTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  addSub: { fontSize: 12, color: Colors.text2 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10, marginBottom: 20 },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { width: 20, backgroundColor: Colors.blue },
  dotInactive: { width: 6, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.text },
  sectionLink: { fontSize: 13, color: Colors.blue },
  emptyCard: { padding: 32, alignItems: 'center', gap: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.text2, textAlign: 'center', lineHeight: 20 },
  setupBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.blue, borderRadius: 12,
    paddingVertical: 11, paddingHorizontal: 20, marginTop: 4,
  },
  setupBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  mRow: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  mIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  mTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  mName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  mSub: { fontSize: 11, color: Colors.text3, marginTop: 4 },
});

const modal = StyleSheet.create({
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
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.text },
  sub: { fontSize: 12, color: Colors.text2 },
  empty: { alignItems: 'center', paddingVertical: 32, gap: 12 },
  emptyTitle: { fontSize: 14, fontWeight: '600', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.text2, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: Colors.glassBorder },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.text3 },
  dotActive: { backgroundColor: Colors.blue },
  rowDate: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.text },
  rowKm: { fontSize: 14, fontWeight: '600', color: Colors.text },
});
