import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar, SafeAreaView, Animated, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';

const KEYS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];
const CORRECT = '1234';

const PinScreen: React.FC = () => {
  const { navTo } = useApp();
  const [pin, setPin]   = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 55, useNativeDriver: true }),
    ]).start();
  };

  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      if (next === CORRECT) {
        setError(false);
        setTimeout(() => navTo('home'), 200);
      } else {
        setError(true);
        shake();
        setTimeout(() => { setPin(''); setError(false); }, 700);
      }
    }
  };

  return (
    <View style={[s.flex1, { backgroundColor: Colors.g1 }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.g1} />
      <SafeAreaView style={[s.flex1, s.center]}>
        <Text style={{ fontSize: scale(48), marginBottom: scale(12) }}>🌿</Text>
        <Text style={s.title}>Enter PIN</Text>
        <Text style={s.sub}>Demo PIN: 1234</Text>

        <Animated.View style={[s.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
          {[0,1,2,3].map(i => (
            <View key={i} style={[s.dot, i < pin.length && s.dotFilled]} />
          ))}
        </Animated.View>

        {error && <Text style={s.error}>Incorrect PIN — try again</Text>}

        <View style={s.numpad}>
          {KEYS.map((k, i) =>
            k === '' ? <View key={i} style={s.key} /> :
            <TouchableOpacity key={i} onPress={() => k === '⌫' ? setPin(p => p.slice(0,-1)) : press(k)}
              style={[s.key, k !== '⌫' && s.keyFilled]} activeOpacity={0.7}>
              <Text style={[s.keyText, k === '⌫' && { fontSize: fs(22) }]}>{k}</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity onPress={() => navTo('home')} style={{ marginTop: scale(28) }}>
          <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: fs(13) }}>Skip for now</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

const s = StyleSheet.create({
  flex1:    { flex: 1 },
  center:   { alignItems: 'center', justifyContent: 'center' },
  title:    { fontSize: fs(22), fontWeight: '700', color: '#fff', marginBottom: scale(6) },
  sub:      { fontSize: fs(13), color: 'rgba(255,255,255,0.55)', marginBottom: scale(36) },
  dotsRow:  { flexDirection: 'row', gap: scale(18), marginBottom: scale(36) },
  dot:      { width: scale(16), height: scale(16), borderRadius: scale(8), borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', backgroundColor: 'rgba(255,255,255,0.2)' },
  dotFilled:{ backgroundColor: '#fff', borderColor: '#fff' },
  error:    { color: Colors.amber, fontSize: fs(13), fontWeight: '600', marginBottom: scale(16) },
  numpad:   { flexDirection: 'row', flexWrap: 'wrap', width: scale(72*3 + 14*2), gap: scale(14) },
  key:      { width: scale(72), height: scale(72), alignItems: 'center', justifyContent: 'center', borderRadius: scale(36) },
  keyFilled:{ backgroundColor: 'rgba(255,255,255,0.13)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)' },
  keyText:  { color: '#fff', fontSize: fs(24), fontWeight: '600' },
});

export default PinScreen;
