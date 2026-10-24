import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { PrimaryButton, GhostButton } from '../../src/components/Buttons';
import { Ionicons } from '@expo/vector-icons';

const slides = [
  {
    isHero: true,
    emoji: null,
    title: 'CarInspector',
    sub: 'Tu copiloto inteligente para el mantenimiento de tu vehículo — siempre un paso adelante del próximo servicio.',
  },
  {
    isHero: false,
    emoji: '📍',
    title: 'Seguimiento real de km',
    sub: 'Estimamos tu odómetro entre registros basándonos en tus hábitos reales de conducción.',
  },
  {
    isHero: false,
    emoji: '🔔',
    title: 'Alertas inteligentes',
    sub: 'Te avisamos antes de que un servicio se venza, no después de que algo salga mal.',
  },
  {
    isHero: false,
    emoji: '✅',
    title: 'Historial completo',
    sub: 'Registra cada servicio, lleva el control y comparte el historial al vender tu carro.',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const slide = slides[step];

  const goNext = () => {
    if (step < slides.length - 1) setStep(step + 1);
    else router.push('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {slide.isHero ? (
          <View style={styles.heroWrapper}>
            <View style={[styles.heroRing, { width: 200, height: 200, borderColor: 'rgba(74,158,255,0.06)' }]} />
            <View style={[styles.heroRing, { width: 160, height: 160, borderColor: 'rgba(74,158,255,0.10)' }]} />
            <View style={styles.heroCore}>
              <Ionicons name="car-outline" size={48} color={Colors.blue} />
            </View>
          </View>
        ) : (
          <View style={styles.emojiBox}>
            <Text style={styles.emoji}>{slide.emoji}</Text>
          </View>
        )}

        <Text style={[styles.title, slide.isHero && styles.titleHero]}>{slide.title}</Text>
        <Text style={styles.sub}>{slide.sub}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => setStep(i)}>
              <View
                style={[
                  styles.dot,
                  i === step ? styles.dotActive : styles.dotInactive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>

        <PrimaryButton
          label={step < slides.length - 1 ? 'Siguiente' : 'Empezar'}
          onPress={goNext}
        />
        {step < slides.length - 1 && (
          <GhostButton label="Omitir" onPress={() => router.push('/(auth)/login')} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  heroWrapper: { width: 200, height: 200, justifyContent: 'center', alignItems: 'center' },
  heroRing: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: 999,
  },
  heroCore: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(74,158,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(74,158,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiBox: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: Colors.blueAlpha10,
    borderWidth: 1,
    borderColor: Colors.blueAlpha30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 40 },
  title: { fontSize: 26, fontWeight: '700', color: Colors.text, textAlign: 'center' },
  titleHero: { fontSize: 34 },
  sub: { fontSize: 16, color: Colors.text2, textAlign: 'center', lineHeight: 24 },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
    alignItems: 'center',
  },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { width: 20, backgroundColor: Colors.blue },
  dotInactive: { width: 6, backgroundColor: 'rgba(255,255,255,0.2)' },
});
