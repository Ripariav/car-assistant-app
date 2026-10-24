import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../../src/theme/colors';
import { GlassCard } from '../../../src/components/GlassCard';

const FAQ = [
  {
    q: '¿Cómo se calcula el km estimado?',
    a: 'Tomamos el km del último registro y sumamos el promedio semanal que configuraste, multiplicado por los días transcurridos.',
  },
  {
    q: '¿Con qué frecuencia debo registrar el odómetro?',
    a: 'Recomendamos cada semana o cada vez que hagas un viaje largo, así la estimación se mantiene precisa.',
  },
  {
    q: '¿Puedo agregar servicios personalizados?',
    a: 'Sí, en la pantalla de detalle de mantenimiento encontrarás la opción para agregar ítems personalizados.',
  },
  {
    q: '¿Mis datos están seguros?',
    a: 'Sí, toda la información se almacena en nuestros servidores con cifrado y nunca se comparte con terceros.',
  },
];

export default function SupportScreen() {
  const router = useRouter();
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  function contact() {
    Linking.openURL('mailto:soporte@carinspector.app').catch(() =>
      Alert.alert('No disponible', 'No se pudo abrir el cliente de correo.'),
    );
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Ayuda y soporte</Text>
        </View>

        <Text style={s.sectionLabel}>PREGUNTAS FRECUENTES</Text>
        {FAQ.map((item, i) => (
          <GlassCard key={i} style={s.faqCard}>
            <TouchableOpacity
              style={s.faqQ}
              onPress={() => setOpenIndex(openIndex === i ? null : i)}
              activeOpacity={0.7}
            >
              <Text style={s.faqQText}>{item.q}</Text>
              <Ionicons
                name={openIndex === i ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={Colors.text3}
              />
            </TouchableOpacity>
            {openIndex === i && (
              <Text style={s.faqA}>{item.a}</Text>
            )}
          </GlassCard>
        ))}

        <Text style={[s.sectionLabel, { marginTop: 20 }]}>CONTACTO</Text>
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          <TouchableOpacity style={s.contactRow} onPress={contact} activeOpacity={0.7}>
            <View style={s.contactIcon}>
              <Ionicons name="mail-outline" size={20} color={Colors.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.contactLabel}>Correo electrónico</Text>
              <Text style={s.contactSub}>soporte@carinspector.app</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.text3} />
          </TouchableOpacity>
        </GlassCard>

        <Text style={s.version}>CarInspector v1.0.0</Text>

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll: { padding: 24, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.glass, justifyContent: 'center', alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700', color: Colors.text },
  sectionLabel: { fontSize: 11, fontWeight: '500', color: Colors.text3, letterSpacing: 0.5, marginBottom: 10 },
  faqCard: { padding: 16, marginBottom: 8 },
  faqQ: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  faqQText: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text, lineHeight: 20 },
  faqA: { fontSize: 13, color: Colors.text2, lineHeight: 20, marginTop: 10 },
  contactRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18 },
  contactIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.blueAlpha10, justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  contactLabel: { fontSize: 15, fontWeight: '500', color: Colors.text },
  contactSub: { fontSize: 12, color: Colors.blue, marginTop: 2 },
  version: { fontSize: 12, color: Colors.text3, textAlign: 'center', marginTop: 32 },
});
