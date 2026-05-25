import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StatusBar, SafeAreaView,
  Animated, StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';

const HupiloLogo: React.FC<{ size?: number; light?: boolean }> = ({ size = 32, light }) => (
  <View style={{
    width: scale(size), height: scale(size), borderRadius: scale(size / 2),
    backgroundColor: light ? 'rgba(255,255,255,0.2)' : Colors.g5,
    alignItems: 'center', justifyContent: 'center',
  }}>
    <Text style={{ fontSize: scale(size * 0.45), color: light ? '#fff' : Colors.g1 }}>🌿</Text>
  </View>
);

const SLIDES = [
  { emoji: '💸', title: 'Track Debts Easily',        body: "Record who owes you, how much, and when it's due. Never forget a debt again.",                    bg: '#E8F5E9', accent: Colors.g1     },
  { emoji: '📦', title: 'Manage Your Stock',          body: 'Track every item — quantities, prices, and low-stock alerts so you never run out.',               bg: '#FFF3E0', accent: Colors.orange },
  { emoji: '📊', title: 'See Your Business Clearly',  body: 'Reports, payment history, and customer insights — all in one place, even offline.',               bg: '#F3E5F5', accent: Colors.purple },
];

const SplashScreen: React.FC = () => {
  const { navTo, go } = useApp();
  const [step, setStep]   = useState(0);
  const [slide, setSlide] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    const t = setTimeout(() => setStep(1), 1800);
    return () => clearTimeout(t);
  }, []);

  const finishOnboarding = () => {
    AsyncStorage.setItem('hupilo:onboarded', 'true').catch(() => {});
    go('pin');
  };

  if (step === 0) return (
    <View style={[s.splash, { backgroundColor: Colors.g1 }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.g1} />
      <Animated.View style={{ opacity: fadeAnim, alignItems: 'center', gap: scale(16) }}>
        <HupiloLogo size={80} light />
        <Text style={s.splashTitle}>Hupilo</Text>
        <Text style={s.splashSub}>Your business. Remembered.</Text>
      </Animated.View>
    </View>
  );

  const sl = SLIDES[slide];
  const isLast = slide === SLIDES.length - 1;

  return (
    <SafeAreaView style={[s.flex1, { backgroundColor: sl.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={sl.bg} />
      <View style={s.onboardContent}>
        <Text style={s.emoji}>{sl.emoji}</Text>
        <Text style={[s.onboardTitle, { color: sl.accent }]}>{sl.title}</Text>
        <Text style={s.onboardBody}>{sl.body}</Text>
        <View style={s.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[s.dot, i === slide && [s.dotActive, { backgroundColor: sl.accent }]]} />
          ))}
        </View>
      </View>
      <View style={s.actions}>
        <TouchableOpacity onPress={() => isLast ? finishOnboarding() : setSlide(slide + 1)}
          style={[s.btn, { backgroundColor: sl.accent }]} activeOpacity={0.82}>
          <Text style={s.btnText}>{isLast ? 'Get Started 🚀' : 'Next'}</Text>
        </TouchableOpacity>
        {!isLast && (
          <TouchableOpacity onPress={finishOnboarding} style={{ marginTop: scale(12) }}>
            <Text style={{ color: Colors.light, textAlign: 'center', fontSize: fs(14) }}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  flex1:        { flex: 1 },
  splash:       { flex: 1, alignItems: 'center', justifyContent: 'center', gap: scale(20) },
  splashTitle:  { fontSize: fs(36), fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  splashSub:    { fontSize: fs(15), color: 'rgba(255,255,255,0.7)' },
  onboardContent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: scale(32) },
  emoji:        { fontSize: scale(80), marginBottom: scale(24) },
  onboardTitle: { fontSize: fs(24), fontWeight: '800', textAlign: 'center', marginBottom: scale(12), lineHeight: scale(30) },
  onboardBody:  { fontSize: fs(14), color: Colors.mid, textAlign: 'center', lineHeight: scale(22) },
  dots:         { flexDirection: 'row', gap: scale(8), marginTop: scale(32) },
  dot:          { width: scale(8), height: scale(8), borderRadius: scale(4), backgroundColor: '#D1D5DB' },
  dotActive:    { width: scale(24) },
  actions:      { padding: scale(24), paddingBottom: scale(32) },
  btn:          { borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center' },
  btnText:      { color: '#fff', fontSize: fs(15), fontWeight: '700' },
});

export default SplashScreen;
