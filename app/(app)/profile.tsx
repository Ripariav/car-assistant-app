import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { GlassCard } from '../../src/components/GlassCard';
import { AppInput } from '../../src/components/AppInput';
import { PrimaryButton } from '../../src/components/Buttons';
import { useAppStore } from '../../src/stores/appStore';
import {
  profileInitials,
  vehicleDisplayName,
  vehicleEstimatedKm,
  type UserProfile,
} from '../../src/types';

function Avatar({ profile, size = 88 }: { profile: UserProfile; size?: number }) {
  if (profile.photoUrl) {
    return (
      <Image
        source={{ uri: profile.photoUrl }}
        style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
      />
    );
  }
  return (
    <View style={[styles.avatarFallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.avatarInitials, { fontSize: size * 0.32 }]}>
        {profileInitials(profile)}
      </Text>
    </View>
  );
}

function EditModal({
  visible,
  profile,
  onSave,
  onClose,
}: {
  visible: boolean;
  profile: UserProfile;
  onSave: (p: UserProfile) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);

  function save() {
    onSave({ ...profile, name: name.trim(), email: email.trim(), phone: phone.trim() });
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={em.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={em.sheet}>
            <View style={em.handle} />
            <Text style={em.title}>Editar perfil</Text>

            <Text style={em.label}>Nombre completo</Text>
            <AppInput value={name} onChangeText={setName} placeholder="Nombre completo" autoCapitalize="words" />

            <Text style={[em.label, { marginTop: 12 }]}>Correo electrónico</Text>
            <AppInput value={email} onChangeText={setEmail} placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" />

            <Text style={[em.label, { marginTop: 12 }]}>Teléfono</Text>
            <AppInput value={phone} onChangeText={setPhone} placeholder="+57 300 000 0000" keyboardType="phone-pad" />

            <View style={em.btnRow}>
              <TouchableOpacity style={em.cancelBtn} onPress={onClose}>
                <Text style={em.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={em.saveBtn} onPress={save}>
                <Text style={em.saveText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, vehicles, setProfile, signOut } = useAppStore();
  const [editVisible, setEditVisible] = useState(false);

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setProfile({ ...profile, photoUrl: result.assets[0].uri });
    }
  }

  async function handleSignOut() {
    await signOut();
    router.replace('/(auth)/welcome');
  }

  const settingsItems = [
    { label: 'Notificaciones', icon: 'notifications-outline' as const, route: '/(app)/settings/notifications' as const },
    { label: 'Unidades y preferencias', icon: 'options-outline' as const, route: '/(app)/settings/preferences' as const },
    { label: 'Exportar datos', icon: 'download-outline' as const, route: '/(app)/settings/export' as const },
    { label: 'Ayuda y soporte', icon: 'help-circle-outline' as const, route: '/(app)/settings/support' as const },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.screenTitle}>Perfil</Text>

        {/* Avatar */}
        <View style={styles.avatarWrapper}>
          <TouchableOpacity onPress={pickPhoto}>
            <Avatar profile={profile} size={88} />
            <View style={styles.cameraBtn}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.profileName}>{profile.name || 'Mi perfil'}</Text>
        {profile.email ? <Text style={styles.profileEmail}>{profile.email}</Text> : null}

        <TouchableOpacity style={styles.editBtn} onPress={() => setEditVisible(true)}>
          <Ionicons name="create-outline" size={13} color={Colors.blue} />
          <Text style={styles.editBtnText}>Editar perfil</Text>
        </TouchableOpacity>

        {/* Vehicles */}
        {vehicles.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>MIS VEHÍCULOS</Text>
            {vehicles.map((v, i) => (
              <GlassCard key={i} style={styles.vehicleCard}>
                <Ionicons name="car-outline" size={22} color={Colors.blue} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.vehicleName}>{vehicleDisplayName(v)}</Text>
                  {v.plate ? (
                    <Text style={styles.vehiclePlate}>{v.plate.toUpperCase()}</Text>
                  ) : null}
                </View>
                <Text style={styles.vehicleKm}>
                  {Math.round(vehicleEstimatedKm(v)).toLocaleString('es-CO')} km
                </Text>
              </GlassCard>
            ))}
          </>
        )}

        {/* Settings */}
        <Text style={[styles.sectionLabel, { marginTop: 16 }]}>CONFIGURACIÓN</Text>
        <GlassCard style={{ overflow: 'hidden' }}>
          {settingsItems.map((item, i) => (
            <View key={item.label}>
              <TouchableOpacity style={styles.settingRow} activeOpacity={0.7} onPress={() => router.push(item.route)}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.text3} />
              </TouchableOpacity>
              {i < settingsItems.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </GlassCard>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.8}>
          <Text style={styles.signOutText}>Cerrar sesión</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      <EditModal
        visible={editVisible}
        profile={profile}
        onSave={setProfile}
        onClose={() => setEditVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 16 },
  screenTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 24 },
  avatarWrapper: { alignItems: 'center', marginBottom: 12 },
  avatar: { borderWidth: 2, borderColor: Colors.blueAlpha40 },
  avatarFallback: {
    backgroundColor: Colors.blueAlpha10, borderWidth: 2, borderColor: Colors.blueAlpha40,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarInitials: { fontWeight: '700', color: Colors.blue },
  cameraBtn: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.blue, borderWidth: 2, borderColor: Colors.bg,
    justifyContent: 'center', alignItems: 'center',
  },
  profileName: { fontSize: 18, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  profileEmail: { fontSize: 13, color: Colors.text2, textAlign: 'center', marginTop: 2 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'center',
    paddingHorizontal: 16, paddingVertical: 6,
    backgroundColor: Colors.blueAlpha10, borderWidth: 1, borderColor: Colors.blueAlpha30,
    borderRadius: 20, marginTop: 8, marginBottom: 28,
  },
  editBtnText: { fontSize: 13, fontWeight: '500', color: Colors.blue },
  sectionLabel: { fontSize: 11, fontWeight: '500', color: Colors.text3, letterSpacing: 0.5, marginBottom: 10 },
  vehicleCard: { flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 8 },
  vehicleName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  vehiclePlate: { fontSize: 12, color: Colors.text2 },
  vehicleKm: { fontSize: 13, fontWeight: '600', color: Colors.text2 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 16 },
  settingLabel: { flex: 1, fontSize: 15, color: Colors.text },
  divider: { height: 1, backgroundColor: Colors.glassBorder, marginHorizontal: 16 },
  signOutBtn: {
    marginTop: 24,
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.25)',
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  signOutText: { fontSize: 14, fontWeight: '600', color: 'rgba(239,68,68,0.7)' },
});

const em = StyleSheet.create({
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
  title: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '500', color: Colors.text2, marginBottom: 8 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  cancelBtn: {
    flex: 1, borderWidth: 1, borderColor: Colors.glassBorder,
    borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },
  cancelText: { fontSize: 14, color: Colors.text2 },
  saveBtn: {
    flex: 2, backgroundColor: Colors.blue,
    borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },
  saveText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});
