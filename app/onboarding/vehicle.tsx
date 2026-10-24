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
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';
import { PrimaryButton } from '../../src/components/Buttons';
import { AppInput } from '../../src/components/AppInput';
import { useAppStore } from '../../src/stores/appStore';
import { kCarBrands, getModels } from '../../src/types';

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

export default function VehicleSetupScreen() {
  const router = useRouter();
  const { pendingVehicle, setPendingVehicle } = useAppStore();

  const [brand, setBrand] = useState(pendingVehicle.brand);
  const [model, setModel] = useState(pendingVehicle.model);
  const [year, setYear] = useState(pendingVehicle.year > 0 ? String(pendingVehicle.year) : '');
  const [plate, setPlate] = useState(pendingVehicle.plate);
  const [nickname, setNickname] = useState(pendingVehicle.nickname);

  const [showBrands, setShowBrands] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [brandQuery, setBrandQuery] = useState(brand);

  const filteredBrands = kCarBrands.filter((b) =>
    b.toLowerCase().includes(brandQuery.toLowerCase()),
  );
  const models = getModels(brand);
  const years = Array.from({ length: 30 }, (_, i) => String(2025 - i));

  const isValid = brand.trim() && model.trim() && year;

  function save() {
    setPendingVehicle({
      ...pendingVehicle,
      brand: brand.trim(),
      model: model.trim(),
      year: parseInt(year, 10),
      plate: plate.trim(),
      nickname: nickname.trim(),
    });
    router.push('/onboarding/mileage');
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
              <Ionicons name="car-outline" size={22} color={Colors.blue} />
            </View>
            <View>
              <Text style={styles.title}>Tu vehículo</Text>
              <Text style={styles.stepLabel}>Paso 1 de 3</Text>
            </View>
          </View>

          <OnboardingProgress step={0} />

          {/* Marca */}
          <Text style={styles.fieldLabel}>Marca</Text>
          <AppInput
            value={brandQuery}
            onChangeText={(t) => {
              setBrandQuery(t);
              setBrand(t);
              setModel('');
              setShowBrands(true);
            }}
            onFocus={() => setShowBrands(true)}
            placeholder="Kia, Renault, Toyota…"
            autoCapitalize="words"
          />
          {showBrands && filteredBrands.length > 0 && (
            <View style={styles.dropdown}>
              {filteredBrands.slice(0, 6).map((b) => (
                <TouchableOpacity
                  key={b}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setBrand(b);
                    setBrandQuery(b);
                    setModel('');
                    setShowBrands(false);
                  }}
                >
                  <Text style={styles.dropdownText}>{b}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Modelo */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Modelo</Text>
          <TouchableOpacity
            style={styles.selectBox}
            onPress={() => brand && setShowModels(!showModels)}
            activeOpacity={0.8}
          >
            <Text style={model ? styles.selectText : styles.selectHint}>
              {model || (brand ? 'Selecciona modelo' : 'Primero escribe la marca')}
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.blue} />
          </TouchableOpacity>
          {showModels && (
            <View style={styles.dropdown}>
              {models.map((m) => (
                <TouchableOpacity
                  key={m}
                  style={styles.dropdownItem}
                  onPress={() => { setModel(m); setShowModels(false); }}
                >
                  <Text style={styles.dropdownText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Año */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Año</Text>
          <AppInput
            value={year}
            onChangeText={setYear}
            placeholder="2020"
            keyboardType="number-pad"
            maxLength={4}
          />

          {/* Placa */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Placa (opcional)</Text>
          <AppInput
            value={plate}
            onChangeText={(t) => setPlate(t.toUpperCase())}
            placeholder="ENE 221"
            autoCapitalize="characters"
            maxLength={7}
          />

          {/* Apodo */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Apodo (opcional)</Text>
          <AppInput
            value={nickname}
            onChangeText={setNickname}
            placeholder='"El Cohete Azul"'
          />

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
  fieldLabel: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  selectBox: {
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: { fontSize: 15, color: Colors.text },
  selectHint: { fontSize: 15, color: Colors.text3 },
  dropdown: {
    backgroundColor: Colors.sheet,
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
  },
  dropdownText: { fontSize: 15, color: Colors.text },
});
