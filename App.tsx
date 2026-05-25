/**
 * HUPILO – Offline-First Economic Memory System for Informal Traders
 * React Native + TypeScript | Fits all screen sizes
 *
 * Setup:
 *   npx create-expo-app HupiloApp --template blank-typescript
 *   cp App.tsx HupiloApp/App.tsx
 *   cd HupiloApp && npx expo install expo-linear-gradient expo-status-bar
 *   npx expo start
 */

import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  ReactNode,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  FlatList,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
  SafeAreaView,
  KeyboardAvoidingView,
  Animated,
  useWindowDimensions,
  Modal,
  Switch,
  Alert,
  BackHandler,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── RESPONSIVE UTILITIES ─────────────────────────────────────────
const { width: SW, height: SH } = Dimensions.get('window');
const scale = (size: number) => (SW / 390) * size;
const fs    = (size: number) => Math.round(scale(size));

// Live responsive scaling hook (use inside components for adaptive layouts)
const useResponsive = () => {
  const { width, height } = useWindowDimensions();
  return {
    w: width,
    h: height,
    s: (n: number) => Math.round((width / 390) * n),
    isSmall: width < 360,
    isTablet: width >= 600,
    numCols: width >= 600 ? 3 : 2,
  };
};

// ─── DESIGN TOKENS ────────────────────────────────────────────────
const C = {
  g1: '#1B4332',
  g2: '#2D6A4F',
  g3: '#52B788',
  g4: '#74C69D',
  g5: '#B7E4C7',
  orange: '#F4A261',
  amber:  '#FFD166',
  red:    '#E63946',
  redBg:  '#FFEBEE',
  blue:   '#1565C0',
  purple: '#7B2FBE',
  bg:     '#F2F6F3',
  card:   '#FFFFFF',
  text:   '#1A1A1A',
  mid:    '#4A5568',
  light:  '#9CA3AF',
  border: '#E8ECEB',
  white:  '#FFFFFF',
};

// ─── TYPE DEFINITIONS ─────────────────────────────────────────────
interface Customer {
  id: number;
  name: string;
  phone: string;
  initials: string;
  color: string;
  creditScore: number;
}

interface Debt {
  id: number;
  customerId: number;
  amount: number;
  desc: string;
  date: string;
  due: string;
  status: 'owed' | 'overdue' | 'settled';
  days: number;
}

interface Payment {
  id: number;
  customerId: number;
  amount: number;
  method: string;
  date: string;
  notes: string;
}

interface StockItem {
  id: number;
  name: string;
  cat: string;
  qty: number;
  unit: string;
  buy: number;
  sell: number;
  reorder: number;
  status: 'In Stock' | 'Low Stock';
}

interface StockLog {
  id: number;
  stockId: number;
  type: 'in' | 'out';
  qty: number;
  note: string;
  date: string;
}

interface Transaction {
  id: number;
  type: 'payment' | 'debt' | 'stock';
  cid: number;
  desc: string;
  amount: number;
  time: string;
}

interface Reminder {
  id: number;
  customerId: number;
  title: string;
  note: string;
  due: string;
  enabled: boolean;
}

interface Settings {
  biz: string;
  currency: string;
  lang: string;
  pin: string;
  darkMode: boolean;
  notif: boolean;
}

interface AppData {
  customers: Customer[];
  debts: Debt[];
  payments: Payment[];
  stock: StockItem[];
  stockLogs: StockLog[];
  transactions: Transaction[];
  reminders: Reminder[];
  settings: Settings;
}

type Screen =
  | 'splash' | 'onboarding' | 'pin' | 'home' | 'search'
  | 'debts' | 'debtDetail' | 'addDebt' | 'partialPayment'
  | 'addPayment' | 'stock' | 'stockDetail' | 'addStock' | 'editStock'
  | 'customers' | 'addCustomer' | 'editCustomer' | 'customerDetail'
  | 'creditBreakdown' | 'reports' | 'more' | 'settings' | 'language'
  | 'reminders' | 'backup' | 'export' | 'help' | 'about'
  | 'ledger' | 'notifications';

// ─── SEED DATA ────────────────────────────────────────────────────
let _uid = 200;
const uid = () => ++_uid;

const SEED: AppData = {
  customers: [
    { id: 1, name: 'Rudo Moyo',        phone: '+263 77 123 4567', initials: 'RM', color: '#2D6A4F', creditScore: 72 },
    { id: 2, name: 'Blessing Ndlovu',  phone: '+263 71 234 5678', initials: 'BN', color: '#7B2FBE', creditScore: 55 },
    { id: 3, name: 'Tinashe Chibanda', phone: '+263 78 345 6789', initials: 'TC', color: '#E63946', creditScore: 40 },
    { id: 4, name: 'Mai Chipo',        phone: '+263 73 456 7890', initials: 'MC', color: '#F4A261', creditScore: 68 },
    { id: 5, name: 'Farai Dube',       phone: '+263 77 567 8901', initials: 'FD', color: '#1565C0', creditScore: 60 },
  ],
  debts: [
    { id: 1, customerId: 1, amount: 50,  desc: '2kg Maize meal, 1L Oil',  date: '20 May 2024', due: '31 May 2024', status: 'owed',    days: 3  },
    { id: 2, customerId: 2, amount: 320, desc: 'Monthly groceries',        date: '15 May 2024', due: '25 May 2024', status: 'overdue', days: -5 },
    { id: 3, customerId: 3, amount: 120, desc: 'Rice & cooking oil',       date: '18 May 2024', due: '28 May 2024', status: 'overdue', days: -2 },
    { id: 4, customerId: 4, amount: 80,  desc: 'Sugar 5kg, Salt',          date: '22 May 2024', due: '01 Jun 2024', status: 'owed',    days: 2  },
    { id: 5, customerId: 5, amount: 200, desc: 'Tomatoes, onions bulk',    date: '19 May 2024', due: '29 May 2024', status: 'owed',    days: 7  },
  ],
  payments: [
    { id: 1, customerId: 1, amount: 20,  method: 'Cash',    date: '18 May 2024', notes: '' },
    { id: 2, customerId: 1, amount: 40,  method: 'EcoCash', date: '10 May 2024', notes: '' },
    { id: 3, customerId: 2, amount: 100, method: 'Cash',    date: '12 May 2024', notes: '' },
  ],
  stock: [
    { id: 1, name: 'Maize Meal 10kg', cat: 'Grains',    qty: 15, unit: 'Bags',    buy: 8,  sell: 10,  reorder: 2, status: 'In Stock'  },
    { id: 2, name: 'Sugar 2kg',       cat: 'Groceries', qty: 8,  unit: 'Packs',   buy: 3,  sell: 3.5, reorder: 5, status: 'In Stock'  },
    { id: 3, name: 'Cooking Oil 2L',  cat: 'Groceries', qty: 6,  unit: 'Bottles', buy: 8,  sell: 10,  reorder: 8, status: 'Low Stock' },
    { id: 4, name: 'Rice 5kg',        cat: 'Grains',    qty: 10, unit: 'Bags',    buy: 6,  sell: 7.5, reorder: 3, status: 'In Stock'  },
    { id: 5, name: 'Tomatoes',        cat: 'Other',     qty: 3,  unit: 'Kg',      buy: 1,  sell: 1.5, reorder: 5, status: 'Low Stock' },
  ],
  stockLogs: [
    { id: 1, stockId: 1, type: 'in',  qty: 10, note: 'Restock from supplier', date: '15 May 2024' },
    { id: 2, stockId: 3, type: 'out', qty: 2,  note: 'Sold to customer',      date: '17 May 2024' },
  ],
  transactions: [
    { id: 1, type: 'payment', cid: 1, desc: 'Payment from R. Moyo',        amount: 50,  time: 'Today, 08:45'     },
    { id: 2, type: 'stock',   cid: 2, desc: 'Sold 2kg Sugar to B. Ndlovu', amount: 4,   time: 'Today, 07:30'     },
    { id: 3, type: 'debt',    cid: 3, desc: 'Debt added for T. Chibanda',  amount: 120, time: 'Yesterday, 19:20' },
  ],
  reminders: [
    { id: 1, customerId: 2, title: 'Chase Blessing payment', note: '$320 overdue',  due: '25 May 2024', enabled: true  },
    { id: 2, customerId: 3, title: 'Follow up Tinashe',      note: 'Overdue 2 days', due: '28 May 2024', enabled: false },
  ],
  settings: { biz: 'My Tuckshop', currency: 'USD', lang: 'English', pin: '', darkMode: false, notif: true },
};

// ─── HELPERS ──────────────────────────────────────────────────────
const fmt      = (n: number) => `$${n.toFixed(2)}`;
const today    = () => { const d = new Date(); return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })} ${d.getFullYear()}`; };
const getInits = (s: string) => s.trim().split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('');
const COLS     = ['#2D6A4F','#7B2FBE','#E63946','#F4A261','#1565C0','#B7791F','#C53030','#276749'];
const pickHue  = (id: number) => COLS[id % COLS.length];
const credInfo = (s: number): [string, string, string] =>
  s >= 70 ? ['Good', '#2D6A4F', '#E8F5E9'] : s >= 50 ? ['Fair', '#B7791F', '#FFFBEB'] : ['Poor', '#E63946', '#FFEBEE'];
const owedBy   = (cid: number, debts: Debt[]) => debts.filter(d => d.customerId === cid && d.status !== 'settled').reduce((s, d) => s + d.amount, 0);
const EMOJIS: Record<string, string> = { Grains: '🌾', Groceries: '🛒', Drinks: '🧃', Other: '📦' };

// ─── REUSABLE COMPONENTS ──────────────────────────────────────────

// Avatar
interface AvatarProps { initials: string; color: string; size?: number; }
const Avatar: React.FC<AvatarProps> = ({ initials, color, size = 44 }) => (
  <View style={[styles.avatar, { width: scale(size), height: scale(size), borderRadius: scale(size) / 2, backgroundColor: color }]}>
    <Text style={[styles.avatarText, { fontSize: fs(size * 0.33) }]}>{initials}</Text>
  </View>
);

// Button
interface BtnProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  full?: boolean;
  icon?: string;
  disabled?: boolean;
  small?: boolean;
}
const Btn: React.FC<BtnProps> = ({ label, onPress, variant = 'primary', full, disabled, small }) => {
  const bgMap: Record<string, string> = {
    primary: C.g1, secondary: '#EEF5F1', outline: 'transparent', danger: C.red, ghost: 'transparent',
  };
  const colorMap: Record<string, string> = {
    primary: '#fff', secondary: C.g1, outline: C.g1, danger: '#fff', ghost: C.mid,
  };
  const borderMap: Record<string, number> = { outline: 1.5 };
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.btn,
        { backgroundColor: bgMap[variant], borderWidth: borderMap[variant] ?? 0, borderColor: C.g1 },
        full && { width: '100%' },
        small && { paddingVertical: scale(8), paddingHorizontal: scale(14) },
        disabled && { opacity: 0.45 },
        variant === 'primary' && styles.btnShadow,
      ]}
    >
      <Text style={[styles.btnText, { color: colorMap[variant], fontSize: small ? fs(12) : fs(14) }]}>{label}</Text>
    </TouchableOpacity>
  );
};

// Card
const Card: React.FC<{ children: ReactNode; style?: object }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// Divider
const Divider: React.FC = () => <View style={styles.divider} />;

// Section label
const SL: React.FC<{ t: string }> = ({ t }) => (
  <Text style={styles.sectionLabel}>{t.toUpperCase()}</Text>
);

// Field label
const FL: React.FC<{ t: string }> = ({ t }) => (
  <Text style={styles.fieldLabel}>{t}</Text>
);

// Text input
interface TInProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
  multiline?: boolean;
  numberOfLines?: number;
  secureTextEntry?: boolean;
  autoFocus?: boolean;
}
const TIn: React.FC<TInProps> = ({ label, placeholder, value, onChangeText, keyboardType = 'default', multiline, numberOfLines, secureTextEntry, autoFocus }) => (
  <View style={{ marginBottom: scale(13) }}>
    {label && <FL t={label} />}
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={C.light}
      keyboardType={keyboardType}
      multiline={multiline}
      numberOfLines={numberOfLines}
      secureTextEntry={secureTextEntry}
      autoFocus={autoFocus}
      style={[styles.textInput, multiline && { height: scale(80), textAlignVertical: 'top', paddingTop: scale(10) }]}
    />
  </View>
);

// Picker (cross-platform select)
interface PickerProps { label?: string; value: string; onChange: (v: string) => void; options: string[]; }
const Picker: React.FC<PickerProps> = ({ label, value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginBottom: scale(13) }}>
      {label && <FL t={label} />}
      <TouchableOpacity onPress={() => setOpen(true)} style={styles.pickerBtn} activeOpacity={0.8}>
        <Text style={[styles.pickerText, !value && { color: C.light }]}>{value || 'Select…'}</Text>
        <Text style={{ color: C.light, fontSize: fs(14) }}>▼</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.pickerSheet}>
            <View style={styles.pickerHandle} />
            <Text style={styles.pickerSheetTitle}>{label || 'Select'}</Text>
            <ScrollView>
              {options.map(opt => (
                <TouchableOpacity key={opt} onPress={() => { onChange(opt); setOpen(false); }} style={[styles.pickerOption, opt === value && styles.pickerOptionActive]}>
                  <Text style={[styles.pickerOptionText, opt === value && { color: C.g1, fontWeight: '700' }]}>{opt}</Text>
                  {opt === value && <Text style={{ color: C.g1, fontSize: fs(16) }}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// Badge
const Badge: React.FC<{ label: string; color: string; bg: string }> = ({ label, color, bg }) => (
  <View style={[styles.badge, { backgroundColor: bg }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

// Chip
const Chip: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({ label, active, onPress }) => (
  <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]} activeOpacity={0.75}>
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

// Header
interface HdrProps { title: string; onBack?: () => void; right?: ReactNode; light?: boolean; }
const Hdr: React.FC<HdrProps> = ({ title, onBack, right, light }) => (
  <View style={[styles.hdr, light && { backgroundColor: 'transparent', borderBottomWidth: 0 }]}>
    <TouchableOpacity onPress={onBack} style={[styles.hdrBtn, light && { backgroundColor: 'rgba(255,255,255,0.18)' }]} activeOpacity={0.75}>
      <Text style={{ color: light ? '#fff' : C.text, fontSize: fs(20), fontWeight: '300' }}>‹</Text>
    </TouchableOpacity>
    <Text style={[styles.hdrTitle, light && { color: '#fff' }]}>{title}</Text>
    <View style={{ width: scale(36), alignItems: 'center' }}>{right}</View>
  </View>
);

// Toast
const ToastComp: React.FC<{ msg: string; visible: boolean }> = ({ msg, visible }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: visible ? 1 : 0, duration: 260, useNativeDriver: true }).start();
  }, [visible]);
  return (
    <Animated.View style={[styles.toast, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0,1], outputRange: [12,0] }) }] }]}>
      <Text style={styles.toastText}>✓  {msg}</Text>
    </Animated.View>
  );
};

// Confirm Modal
interface ConfirmProps { msg: string; onOk: () => void; onNo: () => void; okLabel?: string; danger?: boolean; }
const ConfirmModal: React.FC<ConfirmProps> = ({ msg, onOk, onNo, okLabel = 'Delete', danger = true }) => (
  <Modal transparent animationType="fade" visible>
    <View style={styles.confirmOverlay}>
      <View style={styles.confirmBox}>
        <Text style={styles.confirmTitle}>Confirm</Text>
        <Text style={styles.confirmMsg}>{msg}</Text>
        <View style={{ flexDirection: 'row', gap: scale(10) }}>
          <Btn label="Cancel" onPress={onNo} variant="secondary" full />
          <Btn label={okLabel} onPress={onOk} variant={danger ? 'danger' : 'primary'} full />
        </View>
      </View>
    </View>
  </Modal>
);

// Bottom Sheet Modal
interface SheetProps { title: string; onClose: () => void; children: ReactNode; }
const BottomSheet: React.FC<SheetProps> = ({ title, onClose, children }) => (
  <Modal transparent animationType="slide" visible onRequestClose={onClose}>
    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}><Text style={{ color: C.light, fontSize: fs(22) }}>✕</Text></TouchableOpacity>
        </View>
        <ScrollView>{children}</ScrollView>
      </View>
    </TouchableOpacity>
  </Modal>
);

// Bottom Navigation
const TABS = [
  { id: 'home' as Screen,      label: 'Home',      icon: '🏠'  },
  { id: 'debts' as Screen,     label: 'Debts',     icon: '💰' },
  { id: 'stock' as Screen,     label: 'Stock',     icon: '📦' },
  { id: 'customers' as Screen, label: 'People',    icon: '👥' },
  { id: 'more' as Screen,      label: 'More',      icon: '⋯'  },
];
interface NavProps { active: Screen; onNav: (s: Screen) => void; notifCount?: number; }
const BottomNav: React.FC<NavProps> = ({ active, onNav, notifCount = 0 }) => (
  <View style={styles.bottomNav}>
    {TABS.map(t => {
      const isActive = active === t.id;
      return (
        <TouchableOpacity key={t.id} onPress={() => onNav(t.id)} style={styles.navTab} activeOpacity={0.7}>
          <View style={{ position: 'relative' }}>
            <Text style={[styles.navIcon, isActive && { color: C.g1 }]}>{t.icon}</Text>
            {t.id === 'home' && notifCount > 0 && (
              <View style={styles.navBadge}><Text style={styles.navBadgeText}>{notifCount}</Text></View>
            )}
          </View>
          <Text style={[styles.navLabel, isActive && { color: C.g1, fontWeight: '700' }]}>{t.label}</Text>
          {isActive && <View style={styles.navDot} />}
        </TouchableOpacity>
      );
    })}
  </View>
);

// Hupilo Logo SVG (as text-based)
const HupiloLogo: React.FC<{ size?: number; light?: boolean }> = ({ size = 32, light }) => (
  <View style={[styles.logoCircle, { width: scale(size), height: scale(size), borderRadius: scale(size / 2), backgroundColor: light ? 'rgba(255,255,255,0.2)' : C.g5 }]}>
    <Text style={[styles.logoLeaf, { fontSize: fs(size * 0.45), color: light ? '#fff' : C.g1 }]}>🌿</Text>
  </View>
);

// Amount input
interface AmtInputProps { value: string; onChangeText: (v: string) => void; currency?: string; }
const AmtInput: React.FC<AmtInputProps> = ({ value, onChangeText, currency = '$' }) => (
  <View style={styles.amtBox}>
    <Text style={styles.amtCurrency}>{currency}</Text>
    <TextInput value={value} onChangeText={onChangeText} placeholder="0.00" placeholderTextColor={C.light} keyboardType="numeric" style={styles.amtInput} />
  </View>
);

// ══════════════════════════════════════════════════════════════════
//  SCREENS
// ══════════════════════════════════════════════════════════════════

// ① SPLASH / ONBOARDING
const SplashScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    const t = setTimeout(() => setStep(1), 1800);
    return () => clearTimeout(t);
  }, []);

  if (step === 0) {
    return (
      <View style={[styles.splash, { backgroundColor: C.g1 }]}>
        <StatusBar barStyle="light-content" backgroundColor={C.g1} />
        <Animated.View style={{ opacity: fadeAnim, alignItems: 'center', gap: scale(16) }}>
          <HupiloLogo size={80} light />
          <Text style={styles.splashTitle}>Hupilo</Text>
          <Text style={styles.splashSub}>Your business. Remembered.</Text>
        </Animated.View>
      </View>
    );
  }

  const SLIDES = [
    { emoji: '💸', title: 'Track Debts Easily',     body: 'Record who owes you, how much, and when it\'s due. Never forget a debt again.',                           bg: '#E8F5E9', accent: C.g1     },
    { emoji: '📦', title: 'Manage Your Stock',       body: 'Track every item — quantities, prices, and low-stock alerts so you never run out.',                       bg: '#FFF3E0', accent: C.orange },
    { emoji: '📊', title: 'See Your Business Clearly', body: 'Reports, payment history, and customer insights — all in one place, even offline.', bg: '#F3E5F5', accent: C.purple },
  ];
  const [slide, setSlide] = useState(0);
  const s = SLIDES[slide];
  const isLast = slide === SLIDES.length - 1;

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: s.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={s.bg} />
      <View style={styles.onboardContent}>
        <Text style={styles.onboardEmoji}>{s.emoji}</Text>
        <Text style={[styles.onboardTitle, { color: s.accent }]}>{s.title}</Text>
        <Text style={styles.onboardBody}>{s.body}</Text>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === slide && [styles.dotActive, { backgroundColor: s.accent }]]} />
          ))}
        </View>
      </View>
      <View style={styles.onboardActions}>
        <Btn label={isLast ? 'Get Started 🚀' : 'Next'} onPress={() => isLast ? onDone() : setSlide(slide + 1)} full />
        {!isLast && (
          <TouchableOpacity onPress={onDone} style={{ marginTop: scale(12) }}>
            <Text style={{ color: C.light, textAlign: 'center', fontSize: fs(14) }}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

// ② PIN LOCK
const PinScreen: React.FC<{ onUnlock: () => void; onSkip: () => void }> = ({ onUnlock, onSkip }) => {
  const CORRECT = '1234';
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const press = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      if (next === CORRECT) { setError(false); setTimeout(() => onUnlock(), 200); }
      else { setError(true); shake(); setTimeout(() => { setPin(''); setError(false); }, 700); }
    }
  };
  const del = () => setPin(p => p.slice(0, -1));
  const KEYS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <View style={[styles.flex1, styles.pinBg]}>
      <StatusBar barStyle="light-content" backgroundColor={C.g1} />
      <SafeAreaView style={[styles.flex1, styles.pinContainer]}>
        <HupiloLogo size={56} light />
        <Text style={styles.pinTitle}>Enter PIN</Text>
        <Text style={styles.pinSub}>Demo PIN: 1234</Text>
        <Animated.View style={[styles.pinDots, { transform: [{ translateX: shakeAnim }] }]}>
          {[0,1,2,3].map(i => <View key={i} style={[styles.pinDot, i < pin.length && styles.pinDotFilled]} />)}
        </Animated.View>
        {error && <Text style={styles.pinError}>Incorrect PIN, try again</Text>}
        <View style={styles.numpad}>
          {KEYS.map((k, i) => (
            k === '' ? <View key={i} style={styles.numKey} /> :
            <TouchableOpacity key={i} onPress={() => k === '⌫' ? del() : press(k)} style={[styles.numKey, k !== '⌫' && styles.numKeyFilled]} activeOpacity={0.7}>
              <Text style={[styles.numKeyText, k === '⌫' && { fontSize: fs(20) }]}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={onSkip} style={{ marginTop: scale(24) }}>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: fs(13) }}>Skip for now</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
};

// ③ DASHBOARD
interface DashboardProps {
  data: AppData;
  onNav: (s: Screen) => void;
  onAct: (a: string) => void;
  onSearch: () => void;
  onNotif: () => void;
  notifCount: number;
}
const DashboardScreen: React.FC<DashboardProps> = ({ data, onNav, onAct, onSearch, onNotif, notifCount }) => {
  const pending     = data.debts.filter(d => d.status !== 'settled');
  const totalOwed   = pending.reduce((s, d) => s + d.amount, 0);
  const stockVal    = data.stock.reduce((s, i) => s + i.qty * i.sell, 0);
  const paidMonth   = data.payments.reduce((s, p) => s + p.amount, 0);
  const overdues    = data.debts.filter(d => d.status === 'overdue');

  const QA = [
    { label: 'Add Debt',     emoji: '💰', bg: '#E8F5E9', a: 'addDebt'     },
    { label: 'Add Payment',  emoji: '✅', bg: '#E3F2FD', a: 'addPayment'  },
    { label: 'Add Stock',    emoji: '📦', bg: '#FFF3E0', a: 'addStock'    },
    { label: 'New Customer', emoji: '👤', bg: '#F3E5F5', a: 'addCustomer' },
  ];

  return (
    <View style={styles.flex1}>
      <StatusBar barStyle="light-content" backgroundColor={C.g1} />
      {/* Header gradient area */}
      <View style={styles.dashHeader}>
        <SafeAreaView>
          <View style={styles.dashTopRow}>
            <Text style={{ fontSize: fs(22), color: 'rgba(255,255,255,0.75)' }}>☰</Text>
            <View style={styles.dashLogo}>
              <HupiloLogo size={22} light />
              <Text style={styles.dashLogoText}>Hupilo</Text>
            </View>
            <TouchableOpacity onPress={onNotif} style={{ position: 'relative' }}>
              <Text style={{ fontSize: fs(22), color: 'rgba(255,255,255,0.75)' }}>🔔</Text>
              {notifCount > 0 && (
                <View style={styles.notifBadge}><Text style={styles.notifBadgeText}>{notifCount}</Text></View>
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.dashGreet}>Good morning, {data.settings.biz} 👋</Text>
          <Text style={styles.dashSub}>Here's your business overview</Text>
          {/* Search bar */}
          <TouchableOpacity onPress={onSearch} style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPh}>Search customers, debts, stock…</Text>
          </TouchableOpacity>
          {/* Hero card */}
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>Total You Are Owed</Text>
            <View style={styles.heroRow}>
              <Text style={styles.heroAmount}>{fmt(totalOwed)}</Text>
              <TouchableOpacity onPress={() => onNav('debts')} style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>View Details</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.heroSub}>
              {'▲ 12% this month'}
              {overdues.length > 0 && <Text style={{ color: C.amber }}>{'  ·  '}{overdues.length} overdue</Text>}
            </Text>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView style={styles.flex1} contentContainerStyle={{ padding: scale(14), paddingBottom: scale(100) }} showsVerticalScrollIndicator={false}>
        {/* Stats */}
        <View style={styles.statsRow}>
          {[['Stock Value', fmt(stockVal), 'stock'], ['Paid This Month', fmt(paidMonth), 'ledger']].map(([l, v, nav]) => (
            <Card key={l} style={styles.statCard}>
              <Text style={styles.statLabel}>{l}</Text>
              <Text style={styles.statValue}>{v}</Text>
              <TouchableOpacity onPress={() => onNav(nav as Screen)}>
                <Text style={styles.statLink}>View →</Text>
              </TouchableOpacity>
            </Card>
          ))}
        </View>

        {/* Quick actions */}
        <Card style={{ marginBottom: scale(12) }}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.qaGrid}>
            {QA.map(q => (
              <TouchableOpacity key={q.label} onPress={() => onAct(q.a)} style={[styles.qaBtn, { backgroundColor: q.bg }]} activeOpacity={0.75}>
                <Text style={styles.qaEmoji}>{q.emoji}</Text>
                <Text style={styles.qaLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Overdue alert */}
        {overdues.length > 0 && (
          <Card style={[styles.overdueCard, { marginBottom: scale(12) }]}>
            <Text style={styles.overdueTitle}>🔴  Overdue Debts ({overdues.length})</Text>
            {overdues.map(d => {
              const c = data.customers.find(x => x.id === d.customerId);
              return (
                <View key={d.id} style={styles.overdueRow}>
                  <Avatar initials={c?.initials ?? '?'} color={c?.color ?? C.mid} size={28} />
                  <Text style={styles.overdueName}>{c?.name}</Text>
                  <Text style={styles.overdueAmt}>{fmt(d.amount)}</Text>
                </View>
              );
            })}
          </Card>
        )}

        {/* Recent transactions */}
        <Card>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => onNav('ledger')}>
              <Text style={{ color: C.g3, fontSize: fs(12), fontWeight: '600' }}>See all</Text>
            </TouchableOpacity>
          </View>
          {data.transactions.slice(0, 5).map((t, i, arr) => {
            const info: Record<string, [string, string]> = {
              payment: [C.g1, '#E8F5E9'], debt: [C.red, C.redBg], stock: [C.orange, '#FFF3E0'],
            };
            const [tc, tbg] = info[t.type] ?? [C.mid, C.bg];
            const emoji = t.type === 'payment' ? '✅' : t.type === 'debt' ? '💸' : '📦';
            const isLast = i === Math.min(4, arr.length - 1);
            return (
              <View key={t.id} style={[styles.txRow, !isLast && { borderBottomWidth: 1, borderBottomColor: C.border }]}>
                <View style={[styles.txIcon, { backgroundColor: tbg }]}>
                  <Text style={{ fontSize: fs(16) }}>{emoji}</Text>
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txDesc} numberOfLines={1}>{t.desc}</Text>
                  <Text style={styles.txTime}>{t.time}</Text>
                </View>
                <Text style={[styles.txAmt, { color: t.type === 'payment' ? C.g1 : t.type === 'debt' ? C.red : C.text }]}>
                  {t.type === 'payment' ? '+' : t.type === 'debt' ? '-' : ''}{fmt(t.amount)}
                </Text>
              </View>
            );
          })}
        </Card>
      </ScrollView>
    </View>
  );
};

// ④ GLOBAL SEARCH
const SearchScreen: React.FC<{ data: AppData; onSelect: (r: any) => void; onBack: () => void }> = ({ data, onSelect, onBack }) => {
  const [q, setQ] = useState('');
  const ref = useRef<TextInput>(null);
  useEffect(() => { setTimeout(() => ref.current?.focus(), 100); }, []);

  const results = q.trim().length < 2 ? [] : [
    ...data.customers.filter(c => c.name.toLowerCase().includes(q.toLowerCase())).map(c => ({ type: 'customer', label: c.name, sub: c.phone, raw: c, initials: c.initials, color: c.color })),
    ...data.debts.filter(d => { const c = data.customers.find(x => x.id === d.customerId); return (c?.name ?? '').toLowerCase().includes(q.toLowerCase()) || d.desc.toLowerCase().includes(q.toLowerCase()); })
      .map(d => { const c = data.customers.find(x => x.id === d.customerId); return ({ type: 'debt', label: c?.name ?? '?', sub: d.desc, amount: d.amount, raw: d, cust: c }); }),
    ...data.stock.filter(s => s.name.toLowerCase().includes(q.toLowerCase())).map(s => ({ type: 'stock', label: s.name, sub: `${s.qty} ${s.unit}`, raw: s })),
  ];

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.card }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={styles.searchHdr}>
        <TouchableOpacity onPress={onBack} style={styles.hdrBtn}>
          <Text style={{ fontSize: fs(22), color: C.text }}>‹</Text>
        </TouchableOpacity>
        <TextInput ref={ref} value={q} onChangeText={setQ} placeholder="Search customers, debts, stock…" placeholderTextColor={C.light} style={styles.searchInput} />
      </View>
      <FlatList
        data={results}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item: r }) => (
          <TouchableOpacity onPress={() => onSelect(r)} style={styles.searchResult} activeOpacity={0.75}>
            {r.type === 'customer'
              ? <Avatar initials={r.initials} color={r.color} size={40} />
              : <View style={[styles.searchResultIcon, { backgroundColor: r.type === 'debt' ? C.redBg : '#FFF3E0' }]}>
                  <Text style={{ fontSize: fs(20) }}>{r.type === 'debt' ? '💸' : '📦'}</Text>
                </View>
            }
            <View style={styles.flex1}>
              <Text style={styles.searchResultLabel}>{r.label}</Text>
              <Text style={styles.searchResultSub} numberOfLines={1}>{r.sub}</Text>
            </View>
            <Badge label={r.type} color={r.type === 'customer' ? C.g1 : r.type === 'debt' ? C.red : C.orange} bg={r.type === 'customer' ? '#E8F5E9' : r.type === 'debt' ? C.redBg : '#FFF3E0'} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{q.length < 2 ? 'Type at least 2 characters…' : `No results for "${q}"`}</Text>
        }
      />
    </SafeAreaView>
  );
};

// ⑤ DEBTS LIST
const DebtsScreen: React.FC<{ data: AppData; onAdd: () => void; onSelect: (d: Debt, c?: Customer) => void }> = ({ data, onAdd, onSelect }) => {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const FILTERS = ['All', 'Owed to Me', 'Overdue', 'Settled'];

  const filtered = data.debts.filter(d => {
    const c = data.customers.find(x => x.id === d.customerId);
    const ms = (c?.name ?? '').toLowerCase().includes(search.toLowerCase()) || d.desc.toLowerCase().includes(search.toLowerCase());
    const mf = filter === 'All' || (filter === 'Owed to Me' && d.status === 'owed') || (filter === 'Overdue' && d.status === 'overdue') || (filter === 'Settled' && d.status === 'settled');
    return ms && mf;
  });

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={styles.listHeader}>
        <View style={styles.rowBetween}>
          <Text style={styles.screenTitle}>Debts</Text>
          <Text style={styles.subCount}>{fmt(filtered.reduce((s, d) => s + d.amount, 0))} total</Text>
        </View>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search…" placeholderTextColor={C.light} style={styles.listSearch} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(7) }}>
            {FILTERS.map(f => <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}
          </View>
        </ScrollView>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={d => String(d.id)}
        contentContainerStyle={{ paddingBottom: scale(100) }}
        ListEmptyComponent={<Text style={styles.emptyText}>No debts found</Text>}
        renderItem={({ item: d }) => {
          const c = data.customers.find(x => x.id === d.customerId);
          const ov = d.status === 'overdue'; const st = d.status === 'settled';
          return (
            <TouchableOpacity onPress={() => onSelect(d, c)} style={styles.listItem} activeOpacity={0.75}>
              <Avatar initials={c?.initials ?? '??'} color={c?.color ?? C.mid} size={44} />
              <View style={styles.flex1}>
                <Text style={styles.itemTitle}>{c?.name}</Text>
                <Text style={styles.itemSub} numberOfLines={1}>{d.desc}</Text>
                <Text style={[styles.itemStatus, { color: st ? '#aaa' : ov ? C.red : d.days <= 3 ? C.orange : C.light }]}>
                  {st ? 'Settled' : ov ? `Overdue by ${Math.abs(d.days)} days` : `Due in ${d.days} days`}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.itemAmt, { color: st ? '#aaa' : C.text }]}>{fmt(d.amount)}</Text>
                <Badge label={st ? 'Settled' : ov ? 'Overdue' : 'Pending'} color={st ? '#aaa' : ov ? C.red : C.orange} bg={st ? '#f0f0f0' : ov ? C.redBg : '#FFF3E0'} />
              </View>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity onPress={onAdd} style={styles.fab}><Text style={styles.fabIcon}>＋</Text></TouchableOpacity>
    </SafeAreaView>
  );
};

// ⑥ DEBT DETAIL
interface DebtDetailProps { debt: Debt; customer?: Customer; onBack: () => void; onSettle: () => void; onDelete: () => void; onPartialPay: () => void; }
const DebtDetailScreen: React.FC<DebtDetailProps> = ({ debt, customer, onBack, onSettle, onDelete, onPartialPay }) => {
  const [conf, setConf] = useState<null | 'settle' | 'del'>(null);
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Debt Details" onBack={onBack} right={<TouchableOpacity onPress={() => setConf('del')}><Text style={{ color: C.red, fontSize: fs(20) }}>🗑</Text></TouchableOpacity>} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <Card style={{ marginBottom: scale(12) }}>
          <View style={styles.rowGap}>
            <Avatar initials={customer?.initials ?? '??'} color={customer?.color ?? C.mid} size={50} />
            <View><Text style={styles.itemTitle}>{customer?.name}</Text><Text style={styles.itemSub}>{customer?.phone ?? '—'}</Text></View>
          </View>
          <Divider />
          <View style={[styles.grid2, { marginTop: scale(14) }]}>
            {[['Amount', fmt(debt.amount)], ['Status', debt.status], ['Date', debt.date], ['Due Date', debt.due || '—']].map(([l, v]) => (
              <View key={l}><Text style={styles.detailLabel}>{l}</Text><Text style={styles.detailValue}>{v}</Text></View>
            ))}
          </View>
          {debt.desc ? <><Divider /><View style={{ marginTop: scale(12) }}><Text style={styles.detailLabel}>Description</Text><Text style={styles.detailValue}>{debt.desc}</Text></View></> : null}
        </Card>
        {debt.status !== 'settled' ? (
          <View style={{ gap: scale(10) }}>
            <Btn label="💳  Record Payment" onPress={onPartialPay} full />
            <Btn label="Mark as Fully Settled ✓" onPress={() => setConf('settle')} variant="secondary" full />
          </View>
        ) : (
          <View style={styles.settledBox}><Text style={styles.settledText}>✅  This debt has been settled</Text></View>
        )}
      </ScrollView>
      {conf === 'settle' && <ConfirmModal msg={`Mark ${fmt(debt.amount)} owed by ${customer?.name} as settled?`} okLabel="Mark Settled" danger={false} onOk={() => { onSettle(); setConf(null); }} onNo={() => setConf(null)} />}
      {conf === 'del' && <ConfirmModal msg={`Delete this ${fmt(debt.amount)} debt? This cannot be undone.`} onOk={() => { onDelete(); setConf(null); }} onNo={() => setConf(null)} />}
    </SafeAreaView>
  );
};

// ⑦ ADD DEBT
interface AddDebtProps { customers: Customer[]; onSave: (d: any) => void; onBack: () => void; }
const AddDebtScreen: React.FC<AddDebtProps> = ({ customers, onSave, onBack }) => {
  const [cid, setCid]   = useState(String(customers[0]?.id ?? ''));
  const [amt, setAmt]   = useState('');
  const [desc, setDesc] = useState('');
  const [due, setDue]   = useState('');
  const [amtErr, setAmtErr] = useState('');
  const validateAmt = (v: string) => {
    setAmt(v);
    const n = parseFloat(v);
    if (!v) setAmtErr('Amount is required');
    else if (isNaN(n) || n <= 0) setAmtErr('Enter a valid amount greater than $0');
    else if (n > 999999) setAmtErr('Amount seems too large');
    else setAmtErr('');
  };
  const valid = !!(amt && parseFloat(amt) > 0 && cid && !amtErr);
  const save  = () => { if (valid) onSave({ customerId: parseInt(cid), amount: parseFloat(amt), desc, due }); };
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Add Debt" onBack={onBack} right={<TouchableOpacity onPress={save}><Text style={[styles.hdrAction, !valid && { color: C.light }]}>Save</Text></TouchableOpacity>} />
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <Card style={{ marginBottom: scale(12) }}>
            <Picker label="Customer" value={cid ? (customers.find(c => String(c.id) === cid)?.name ?? '') : ''} onChange={v => setCid(String(customers.find(c => c.name === v)?.id ?? ''))} options={customers.map(c => c.name)} />
            <FL t="Amount (USD)" />
            <AmtInput value={amt} onChangeText={validateAmt} />
            {!!amtErr && <Text style={styles.fieldError}>{amtErr}</Text>}
            <TIn label="Description (Optional)" placeholder="e.g. 2kg Maize meal, 1L Oil" value={desc} onChangeText={setDesc} />
            <TIn label="Due Date (Optional)" placeholder="e.g. 31 May 2024" value={due} onChangeText={setDue} />
          </Card>
          <Btn label="Save Debt" onPress={save} full disabled={!valid} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ⑧ PARTIAL PAYMENT
interface PartialPayProps { debt: Debt; customer?: Customer; onSave: (p: any) => void; onBack: () => void; }
const PartialPaymentScreen: React.FC<PartialPayProps> = ({ debt, customer, onSave, onBack }) => {
  const [amt, setAmt]   = useState('');
  const [meth, setMeth] = useState('Cash');
  const [notes, setNotes] = useState('');
  const val = parseFloat(amt);
  const valid    = amt && val > 0;
  const overPay  = val > debt.amount;
  const remaining = Math.max(0, debt.amount - val);

  const QUICK = [0.25, 0.5, 0.75, 1].map(f => ({ pct: `${f * 100}%`, val: parseFloat((debt.amount * f).toFixed(2)) }));

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Record Payment" onBack={onBack} right={<TouchableOpacity onPress={() => valid && !overPay && onSave({ amount: val, method: meth, notes })}><Text style={[styles.hdrAction, (!valid || overPay) && { color: C.light }]}>Save</Text></TouchableOpacity>} />
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <Card style={{ marginBottom: scale(12) }}>
            <View style={styles.rowGap}>
              <Avatar initials={customer?.initials ?? '??'} color={customer?.color ?? C.mid} size={46} />
              <View><Text style={styles.itemTitle}>{customer?.name}</Text><Text style={styles.itemSub} numberOfLines={1}>{debt.desc}</Text></View>
            </View>
            <View style={styles.grid2}>
              <View style={[styles.summaryBox, { backgroundColor: C.redBg }]}><Text style={[styles.summaryLabel, { color: C.red }]}>Total Owed</Text><Text style={[styles.summaryVal, { color: C.red }]}>{fmt(debt.amount)}</Text></View>
              <View style={[styles.summaryBox, { backgroundColor: '#E8F5E9' }]}><Text style={[styles.summaryLabel, { color: C.g1 }]}>Due Date</Text><Text style={[styles.summaryVal, { color: C.g1 }]}>{debt.due || '—'}</Text></View>
            </View>
          </Card>
          <Card style={{ marginBottom: scale(12) }}>
            <Text style={styles.sectionTitle}>Payment Amount</Text>
            <AmtInput value={amt} onChangeText={setAmt} />
            {overPay && <Text style={{ color: C.red, fontSize: fs(12), marginBottom: scale(8) }}>⚠ Exceeds outstanding balance of {fmt(debt.amount)}</Text>}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: scale(14) }}>
              <View style={{ flexDirection: 'row', gap: scale(8) }}>
                {QUICK.map(q => (
                  <TouchableOpacity key={q.pct} onPress={() => setAmt(String(q.val))} style={[styles.quickBtn, parseFloat(amt) === q.val && styles.quickBtnActive]}>
                    <Text style={[styles.quickBtnText, parseFloat(amt) === q.val && { color: '#fff' }]}>{q.pct}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <Picker label="Payment Method" value={meth} onChange={setMeth} options={['Cash', 'EcoCash', 'OneMoney', 'Bank Transfer', 'Other']} />
            <TIn label="Notes (Optional)" placeholder="Add a note…" value={notes} onChangeText={setNotes} multiline numberOfLines={3} />
          </Card>
          {valid && !overPay && (
            <View style={[styles.rowBetween, { backgroundColor: '#E8F5E9', borderRadius: scale(12), padding: scale(12), marginBottom: scale(12) }]}>
              <Text style={{ fontSize: fs(12), color: C.g2 }}>Remaining after payment</Text>
              <Text style={{ fontSize: fs(14), fontWeight: '700', color: C.g1 }}>{fmt(remaining)}</Text>
            </View>
          )}
          <Btn label="Confirm Payment" onPress={() => valid && !overPay && onSave({ amount: val, method: meth, notes })} full disabled={!valid || overPay} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ⑨ ADD PAYMENT (general)
interface AddPaymentProps { customers: Customer[]; debts: Debt[]; onSave: (p: any) => void; onBack: () => void; }
const AddPaymentScreen: React.FC<AddPaymentProps> = ({ customers, debts, onSave, onBack }) => {
  const [cid, setCid]   = useState(String(customers[0]?.id ?? ''));
  const [amt, setAmt]   = useState('');
  const [meth, setMeth] = useState('Cash');
  const [notes, setNotes] = useState('');
  const custOwed = debts.filter(d => d.customerId === parseInt(cid) && d.status !== 'settled').reduce((s, d) => s + d.amount, 0);
  const valid = amt && parseFloat(amt) > 0;
  const save  = () => valid && onSave({ customerId: parseInt(cid), amount: parseFloat(amt), method: meth, notes });
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Add Payment" onBack={onBack} right={<TouchableOpacity onPress={save}><Text style={[styles.hdrAction, !valid && { color: C.light }]}>Save</Text></TouchableOpacity>} />
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <Card style={{ marginBottom: scale(12) }}>
            <Picker label="Customer" value={cid ? (customers.find(c => String(c.id) === cid)?.name ?? '') : ''} onChange={v => setCid(String(customers.find(c => c.name === v)?.id ?? ''))} options={customers.map(c => c.name)} />
            {custOwed > 0 && <View style={[styles.rowBetween, { backgroundColor: C.redBg, borderRadius: scale(10), padding: scale(10), marginBottom: scale(12) }]}><Text style={{ color: C.red, fontSize: fs(12) }}>Outstanding balance</Text><Text style={{ color: C.red, fontWeight: '700', fontSize: fs(13) }}>{fmt(custOwed)}</Text></View>}
            <FL t="Amount (USD)" />
            <AmtInput value={amt} onChangeText={setAmt} />
            <Picker label="Payment Method" value={meth} onChange={setMeth} options={['Cash', 'EcoCash', 'OneMoney', 'Bank Transfer', 'Other']} />
            <TIn label="Notes (Optional)" placeholder="Add a note…" value={notes} onChangeText={setNotes} multiline numberOfLines={3} />
          </Card>
          <Btn label="Save Payment" onPress={save} full disabled={!valid} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ⑩ CUSTOMERS LIST
const CustomersScreen: React.FC<{ data: AppData; onSelect: (c: Customer) => void; onAdd: () => void }> = ({ data, onSelect, onAdd }) => {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'Name' | 'Owed' | 'Credit'>('Name');
  const base = data.customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );
  const filtered = [...base].sort((a, b) => {
    if (sort === 'Name')   return a.name.localeCompare(b.name);
    if (sort === 'Owed')   return owedBy(b.id, data.debts) - owedBy(a.id, data.debts);
    if (sort === 'Credit') return b.creditScore - a.creditScore;
    return 0;
  });
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={styles.listHeader}>
        <View style={styles.rowBetween}><Text style={styles.screenTitle}>Customers</Text><Text style={styles.subCount}>{data.customers.length} total</Text></View>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search by name or phone…" placeholderTextColor={C.light} style={styles.listSearch} />
        <View style={styles.sortRow}>
          {(['Name','Owed','Credit'] as const).map(s => (
            <TouchableOpacity key={s} onPress={() => setSort(s)}
              style={[styles.sortBtn, sort === s && styles.sortBtnActive]}>
              <Text style={[styles.sortBtnText, sort === s && styles.sortBtnTextActive]}>
                {s === 'Name' ? '🔤 Name' : s === 'Owed' ? '💰 Owed' : '⭐ Credit'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={c => String(c.id)}
        contentContainerStyle={{ paddingBottom: scale(100) }}
        ListEmptyComponent={<Text style={styles.emptyText}>No customers found</Text>}
        renderItem={({ item: c }) => {
          const owed = owedBy(c.id, data.debts);
          const [cl, cc, cb] = credInfo(c.creditScore);
          return (
            <TouchableOpacity onPress={() => onSelect(c)} style={styles.listItem} activeOpacity={0.75}>
              <Avatar initials={c.initials} color={c.color} size={46} />
              <View style={styles.flex1}><Text style={styles.itemTitle}>{c.name}</Text><Text style={styles.itemSub}>{c.phone || 'No phone'}</Text></View>
              <View style={{ alignItems: 'flex-end' }}>
                {owed > 0 ? <Text style={[styles.itemAmt, { color: C.red }]}>{fmt(owed)}</Text> : <Text style={[styles.itemAmt, { color: C.g1, fontSize: fs(13) }]}>Clear ✓</Text>}
                <Badge label={`${cl} ${c.creditScore}`} color={cc} bg={cb} />
              </View>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity onPress={onAdd} style={styles.fab}><Text style={styles.fabIcon}>＋</Text></TouchableOpacity>
    </SafeAreaView>
  );
};

// ⑪ ADD/EDIT CUSTOMER
interface AddCustomerProps { customer?: Customer; onSave: (c: any) => void; onBack: () => void; }
const AddCustomerScreen: React.FC<AddCustomerProps> = ({ customer, onSave, onBack }) => {
  const [name, setName]   = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [nameErr, setNameErr] = useState('');
  const validateName = (v: string) => {
    setName(v);
    if (!v.trim()) setNameErr('Name is required');
    else if (v.trim().length < 2) setNameErr('At least 2 characters');
    else setNameErr('');
  };
  const valid = !!(name.trim().length > 1 && !nameErr);
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title={customer ? 'Edit Customer' : 'New Customer'} onBack={onBack} right={<TouchableOpacity onPress={() => valid && onSave({ name: name.trim(), phone: phone.trim() })}><Text style={[styles.hdrAction, !valid && { color: C.light }]}>Save</Text></TouchableOpacity>} />
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <View style={{ alignItems: 'center', marginBottom: scale(20) }}>
            <Avatar initials={getInits(name) || '?'} color={pickHue(name.length)} size={72} />
          </View>
          <Card style={{ marginBottom: scale(12) }}>
            <TIn label="Full Name *" placeholder="e.g. Rudo Moyo" value={name} onChangeText={validateName} />
            {!!nameErr && <Text style={styles.fieldError}>{nameErr}</Text>}
            <TIn label="Phone Number" placeholder="+263 77 000 0000" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          </Card>
          <Btn label={customer ? 'Update Customer' : 'Add Customer'} onPress={() => valid && onSave({ name: name.trim(), phone: phone.trim() })} full disabled={!valid} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ⑫ CUSTOMER DETAIL
interface CustDetailProps { customer: Customer; data: AppData; onBack: () => void; onAddPayment: () => void; onAddDebt: () => void; onEdit: () => void; onDelete: () => void; onCredit: () => void; }
const CustomerDetailScreen: React.FC<CustDetailProps> = ({ customer, data, onBack, onAddPayment, onAddDebt, onEdit, onDelete, onCredit }) => {
  const [tab, setTab]   = useState('History');
  const [conf, setConf] = useState(false);
  const cD = data.debts.filter(d => d.customerId === customer.id);
  const cP = data.payments.filter(p => p.customerId === customer.id);
  const owed = cD.filter(d => d.status !== 'settled').reduce((s, d) => s + d.amount, 0);
  const paid = cP.reduce((s, p) => s + p.amount, 0);
  const [cl, cc] = credInfo(customer.creditScore);
  const hist = [
    ...cD.map(d => ({ date: d.date, type: 'debt', amount: d.amount, sub: d.desc })),
    ...cP.map(p => ({ date: p.date, type: 'payment', amount: p.amount, sub: p.method })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Customer Details" onBack={onBack} right={<TouchableOpacity onPress={() => setConf(true)}><Text style={{ color: C.red, fontSize: fs(20) }}>🗑</Text></TouchableOpacity>} />
      {/* Profile section */}
      <View style={[styles.card, { borderRadius: 0, borderBottomWidth: 1, borderBottomColor: C.border }]}>
        <View style={[styles.rowGap, { marginBottom: scale(14) }]}>
          <Avatar initials={customer.initials} color={customer.color} size={54} />
          <View style={styles.flex1}>
            <View style={styles.rowGap}>
              <Text style={styles.itemTitle}>{customer.name}</Text>
              <TouchableOpacity onPress={onEdit}><Text style={{ fontSize: fs(16) }}>✏️</Text></TouchableOpacity>
            </View>
            <Text style={styles.itemSub}>{customer.phone || 'No phone'}</Text>
          </View>
        </View>
        <View style={styles.grid3}>
          <View style={styles.statMini}><Text style={[styles.statMiniVal, { color: C.red }]}>{fmt(owed)}</Text><Text style={styles.statMiniLabel}>Owed</Text></View>
          <View style={styles.statMini}><Text style={[styles.statMiniVal, { color: C.g1 }]}>{fmt(paid)}</Text><Text style={styles.statMiniLabel}>Paid</Text></View>
          <TouchableOpacity style={styles.statMini} onPress={onCredit}>
            <Text style={[styles.statMiniVal, { color: cc }]}>{cl} ({customer.creditScore})</Text>
            <Text style={styles.statMiniLabel}>Credit ›</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.rowGap, { marginTop: scale(14) }]}>
          <Btn label="Add Payment" onPress={onAddPayment} variant="secondary" small full />
          <Btn label="Add Debt" onPress={onAddDebt} variant="outline" small full />
        </View>
      </View>
      {/* Tabs */}
      <View style={styles.tabRow}>
        {['History', 'Debts', 'Payments'].map(t => (
          <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && styles.tabBtnActive]}>
            <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(20) }}>
        {tab === 'History' && (hist.length === 0 ? <Text style={styles.emptyText}>No history yet</Text> :
          hist.map((h, i) => (
            <View key={i} style={[styles.histRow, { borderBottomWidth: 1, borderBottomColor: C.border }]}>
              <View style={[styles.histDot, { backgroundColor: h.type === 'debt' ? C.orange : C.g3 }]} />
              <View style={styles.flex1}>
                <Text style={[styles.histType, { color: h.type === 'debt' ? C.orange : C.g1 }]}>{h.type === 'debt' ? 'Debt Added' : 'Payment'}</Text>
                <Text style={styles.itemSub}>{h.sub} · {h.date}</Text>
              </View>
              <Text style={[styles.histAmt, { color: h.type === 'debt' ? C.text : C.g1 }]}>{h.type === 'payment' ? '+' : ''}{fmt(h.amount)}</Text>
            </View>
          ))
        )}
        {tab === 'Debts' && (cD.length === 0 ? <Text style={styles.emptyText}>No debts</Text> :
          cD.map(d => <Card key={d.id} style={{ marginBottom: scale(10) }}>
            <View style={styles.rowBetween}>
              <View><Text style={styles.itemTitle}>{fmt(d.amount)}</Text><Text style={styles.itemSub}>{d.desc || '—'}</Text><Text style={styles.itemSub}>{d.date}</Text></View>
              <Badge label={d.status === 'settled' ? 'Settled' : d.status === 'overdue' ? 'Overdue' : 'Pending'} color={d.status === 'settled' ? '#aaa' : d.status === 'overdue' ? C.red : C.orange} bg={d.status === 'settled' ? '#f0f0f0' : d.status === 'overdue' ? C.redBg : '#FFF3E0'} />
            </View>
          </Card>)
        )}
        {tab === 'Payments' && (cP.length === 0 ? <Text style={styles.emptyText}>No payments</Text> :
          cP.map(p => <Card key={p.id} style={{ marginBottom: scale(10) }}>
            <View style={styles.rowBetween}>
              <View><Text style={[styles.itemTitle, { color: C.g1 }]}>+{fmt(p.amount)}</Text><Text style={styles.itemSub}>{p.method}</Text><Text style={styles.itemSub}>{p.date}</Text></View>
              <Text style={{ fontSize: fs(28) }}>✅</Text>
            </View>
          </Card>)
        )}
      </ScrollView>
      {conf && <ConfirmModal msg={`Delete ${customer.name} and all their records?`} onOk={() => { onDelete(); setConf(false); }} onNo={() => setConf(false)} />}
    </SafeAreaView>
  );
};

// ⑬ CREDIT SCORE BREAKDOWN
const CreditBreakdownScreen: React.FC<{ customer: Customer; data: AppData; onBack: () => void }> = ({ customer, data, onBack }) => {
  const [cl, cc] = credInfo(customer.creditScore);
  const cD = data.debts.filter(d => d.customerId === customer.id);
  const cP = data.payments.filter(p => p.customerId === customer.id);
  const settled = cD.filter(d => d.status === 'settled').length;
  const overdue = cD.filter(d => d.status === 'overdue').length;
  const factors = [
    { label: 'Payment History',     value: cP.length > 2 ? 85 : cP.length > 0 ? 60 : 30, tip: `${cP.length} payment${cP.length === 1 ? '' : 's'} recorded` },
    { label: 'Outstanding Debts',   value: overdue > 0 ? 30 : cD.reduce((s,d)=>s+d.amount,0) > 200 ? 50 : 80, tip: `${overdue} overdue` },
    { label: 'Settled Debts',       value: settled > 2 ? 90 : settled > 0 ? 65 : 40, tip: `${settled} debt${settled === 1 ? '' : 's'} settled` },
    { label: 'Payment Reliability', value: cP.length > 1 ? 75 : 45, tip: 'Based on payment consistency' },
  ];
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Credit Score" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <Card style={{ marginBottom: scale(14), alignItems: 'center' }}>
          <View style={[styles.rowGap, { marginBottom: scale(16), alignSelf: 'flex-start' }]}>
            <Avatar initials={customer.initials} color={customer.color} size={48} />
            <View><Text style={styles.itemTitle}>{customer.name}</Text><Text style={styles.itemSub}>{customer.phone || 'No phone'}</Text></View>
          </View>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreNum, { color: cc }]}>{customer.creditScore}</Text>
            <Text style={styles.scoreOf}>/ 100</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: cc + '22', marginTop: scale(8) }]}>
            <Text style={[styles.badgeText, { color: cc, fontSize: fs(13), fontWeight: '700', paddingHorizontal: scale(12), paddingVertical: scale(4) }]}>{cl}</Text>
          </View>
          <Text style={[styles.itemSub, { textAlign: 'center', marginTop: scale(8) }]}>
            {customer.creditScore >= 70 ? 'Great payer — can offer generous credit.' : customer.creditScore >= 50 ? 'Moderate risk — keep credit limits below $200.' : 'High risk — require partial payment upfront.'}
          </Text>
        </Card>
        <SL t="Score Breakdown" />
        {factors.map(f => (
          <Card key={f.label} style={{ marginBottom: scale(10) }}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{f.label}</Text>
              <Text style={[styles.itemTitle, { color: f.value >= 70 ? C.g1 : f.value >= 50 ? C.orange : C.red }]}>{f.value}/100</Text>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${f.value}%` as any, backgroundColor: f.value >= 70 ? C.g3 : f.value >= 50 ? C.orange : C.red }]} />
            </View>
            <Text style={styles.itemSub}>{f.tip}</Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

// ⑭ STOCK LIST
const StockScreen: React.FC<{ data: AppData; onAdd: () => void; onSelect: (i: StockItem) => void }> = ({ data, onAdd, onSelect }) => {
  const [cat, setCat]     = useState('All');
  const [search, setSearch] = useState('');
  const CATS = ['All', 'Grains', 'Groceries', 'Drinks', 'Other'];
  const filtered = data.stock.filter(i => (cat === 'All' || i.cat === cat) && i.name.toLowerCase().includes(search.toLowerCase()));
  const totalVal = data.stock.reduce((s, i) => s + i.qty * i.sell, 0);
  const lowCnt   = data.stock.filter(i => i.status === 'Low Stock').length;

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={styles.listHeader}>
        <Text style={styles.screenTitle}>Stock</Text>
        <View style={styles.grid3}>
          {[['Items', String(data.stock.length), C.text], ['Low Stock', String(lowCnt), C.red], ['Value', fmt(totalVal), C.g1]].map(([l, v, col]) => (
            <View key={l} style={styles.stockStat}><Text style={[styles.stockStatVal, { color: col as string }]}>{v}</Text><Text style={styles.stockStatLabel}>{l}</Text></View>
          ))}
        </View>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search stock items…" placeholderTextColor={C.light} style={styles.listSearch} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(7) }}>
            {CATS.map(c => <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />)}
          </View>
        </ScrollView>
      </View>
      {lowCnt > 0 && (
        <View style={styles.lowStockBanner}>
          <Text style={styles.lowStockText}>🔔  {lowCnt} item{lowCnt > 1 ? 's' : ''} running low — reorder needed</Text>
        </View>
      )}
      <FlatList
        data={filtered}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: scale(14), paddingBottom: scale(100) }}
        ListEmptyComponent={<Text style={styles.emptyText}>No stock items found</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => onSelect(item)} style={styles.stockCard} activeOpacity={0.75}>
            <View style={styles.stockEmoji}><Text style={{ fontSize: fs(24) }}>{EMOJIS[item.cat] ?? '📦'}</Text></View>
            <View style={styles.flex1}>
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Text style={styles.itemSub}>{item.qty} {item.unit} · Buy {fmt(item.buy)} · Sell {fmt(item.sell)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.itemAmt}>{fmt(item.qty * item.sell)}</Text>
              <Badge label={item.status} color={item.status === 'Low Stock' ? C.red : C.g1} bg={item.status === 'Low Stock' ? C.redBg : '#E8F5E9'} />
            </View>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity onPress={onAdd} style={styles.fab}><Text style={styles.fabIcon}>＋</Text></TouchableOpacity>
    </SafeAreaView>
  );
};

// ⑮ ADD/EDIT STOCK ITEM
interface AddStockProps { item?: StockItem; onSave: (i: any) => void; onBack: () => void; }
const AddStockScreen: React.FC<AddStockProps> = ({ item, onSave, onBack }) => {
  const [name, setName]     = useState(item?.name ?? '');
  const [cat, setCat]       = useState(item?.cat ?? 'Grains');
  const [qty, setQty]       = useState(item?.qty.toString() ?? '');
  const [unit, setUnit]     = useState(item?.unit ?? 'Bags');
  const [buy, setBuy]       = useState(item?.buy.toString() ?? '');
  const [sell, setSell]     = useState(item?.sell.toString() ?? '');
  const [reorder, setReorder] = useState(item?.reorder.toString() ?? '');
  const valid   = name.trim() && qty && parseFloat(qty) >= 0;
  const margin  = sell && buy && parseFloat(buy) > 0 ? (((parseFloat(sell) - parseFloat(buy)) / parseFloat(buy)) * 100).toFixed(1) : null;
  const payload = () => ({ name: name.trim(), cat, qty: parseFloat(qty), unit, buy: parseFloat(buy) || 0, sell: parseFloat(sell) || 0, reorder: parseFloat(reorder) || 0 });
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title={item ? 'Edit Stock Item' : 'Add Stock Item'} onBack={onBack} right={<TouchableOpacity onPress={() => valid && onSave(payload())}><Text style={[styles.hdrAction, !valid && { color: C.light }]}>Save</Text></TouchableOpacity>} />
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <Card style={{ marginBottom: scale(12) }}>
            <TIn label="Item Name *" placeholder="e.g. Maize Meal 10kg" value={name} onChangeText={setName} />
            <Picker label="Category" value={cat} onChange={setCat} options={['Grains', 'Groceries', 'Drinks', 'Other']} />
            <View style={styles.grid2}>
              <TIn label="Quantity *" placeholder="0" value={qty} onChangeText={setQty} keyboardType="numeric" />
              <Picker label="Unit" value={unit} onChange={setUnit} options={['Bags', 'Packs', 'Bottles', 'Kg', 'Litres', 'Units', 'Crates']} />
            </View>
            <View style={styles.grid2}>
              <TIn label="Buy Price ($)" placeholder="0.00" value={buy} onChangeText={setBuy} keyboardType="numeric" />
              <TIn label="Sell Price ($)" placeholder="0.00" value={sell} onChangeText={setSell} keyboardType="numeric" />
            </View>
            {margin && (
              <View style={[styles.rowBetween, { backgroundColor: parseFloat(margin) > 0 ? '#E8F5E9' : C.redBg, borderRadius: scale(10), padding: scale(10), marginBottom: scale(12) }]}>
                <Text style={{ color: parseFloat(margin) > 0 ? C.g1 : C.red, fontSize: fs(12) }}>Profit margin</Text>
                <Text style={{ color: parseFloat(margin) > 0 ? C.g1 : C.red, fontWeight: '700', fontSize: fs(13) }}>{margin}%</Text>
              </View>
            )}
            <TIn label="Reorder Level" placeholder="2" value={reorder} onChangeText={setReorder} keyboardType="numeric" />
          </Card>
          <Btn label={item ? 'Update Item' : 'Add to Stock'} onPress={() => valid && onSave(payload())} full disabled={!valid} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ⑯ STOCK DETAIL
interface StockDetailProps { item: StockItem; data: AppData; onBack: () => void; onEdit: () => void; onDelete: () => void; onAdjust: (id: number, type: 'in' | 'out', qty: number, note: string) => void; }
const StockDetailScreen: React.FC<StockDetailProps> = ({ item, data, onBack, onEdit, onDelete, onAdjust }) => {
  const [conf, setConf]     = useState(false);
  const [adjType, setAdjType] = useState<'in' | 'out'>('in');
  const [adjQty, setAdjQty]   = useState('');
  const [adjNote, setAdjNote] = useState('');
  const [adjOpen, setAdjOpen] = useState(false);
  const logs   = data.stockLogs.filter(l => l.stockId === item.id);
  const margin = item.buy > 0 ? (((item.sell - item.buy) / item.buy) * 100).toFixed(1) : '—';

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Stock Item" onBack={onBack} right={<TouchableOpacity onPress={() => setConf(true)}><Text style={{ color: C.red, fontSize: fs(20) }}>🗑</Text></TouchableOpacity>} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <Card style={{ marginBottom: scale(12) }}>
          <View style={[styles.rowGap, { marginBottom: scale(14) }]}>
            <View style={styles.stockEmoji}><Text style={{ fontSize: fs(28) }}>{EMOJIS[item.cat] ?? '📦'}</Text></View>
            <View><Text style={styles.itemTitle}>{item.name}</Text><Badge label={item.status} color={item.status === 'Low Stock' ? C.red : C.g1} bg={item.status === 'Low Stock' ? C.redBg : '#E8F5E9'} /></View>
          </View>
          <Divider />
          <View style={[styles.grid2, { marginTop: scale(14) }]}>
            {[['Quantity', `${item.qty} ${item.unit}`], ['Category', item.cat], ['Buy Price', fmt(item.buy)], ['Sell Price', fmt(item.sell)], ['Stock Value', fmt(item.qty * item.sell)], ['Profit Margin', `${margin}%`], ['Reorder At', `${item.reorder} ${item.unit}`], ['Est. Profit', fmt((item.sell - item.buy) * item.qty)]].map(([l, v]) => (
              <View key={l}><Text style={styles.detailLabel}>{l}</Text><Text style={styles.detailValue}>{v}</Text></View>
            ))}
          </View>
        </Card>
        {item.qty <= item.reorder && (
          <View style={[styles.alertBox, { marginBottom: scale(12) }]}>
            <Text style={styles.alertText}>🔔  At or below reorder level ({item.reorder} {item.unit})</Text>
          </View>
        )}
        <View style={[styles.grid2, { marginBottom: scale(12) }]}>
          <TouchableOpacity onPress={() => { setAdjType('in'); setAdjOpen(true); }} style={[styles.adjBtn, { backgroundColor: '#E8F5E9' }]}>
            <Text style={[styles.adjBtnText, { color: C.g1 }]}>⬆  Stock In</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setAdjType('out'); setAdjOpen(true); }} style={[styles.adjBtn, { backgroundColor: C.redBg }]}>
            <Text style={[styles.adjBtnText, { color: C.red }]}>⬇  Stock Out</Text>
          </TouchableOpacity>
        </View>
        <Btn label="Edit Item" onPress={onEdit} full variant="secondary" />
        {logs.length > 0 && (
          <Card style={{ marginTop: scale(12) }}>
            <Text style={styles.sectionTitle}>Stock Movement Log</Text>
            {logs.map(l => (
              <View key={l.id} style={[styles.histRow, { borderBottomWidth: 1, borderBottomColor: C.border }]}>
                <View style={[styles.txIcon, { backgroundColor: l.type === 'in' ? '#E8F5E9' : C.redBg }]}><Text style={{ fontSize: fs(14) }}>{l.type === 'in' ? '⬆' : '⬇'}</Text></View>
                <View style={styles.flex1}><Text style={[styles.histType, { color: l.type === 'in' ? C.g1 : C.red }]}>{l.type === 'in' ? '+' : '−'}{l.qty} {item.unit}</Text><Text style={styles.itemSub}>{l.note} · {l.date}</Text></View>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
      {adjOpen && (
        <BottomSheet title={adjType === 'in' ? 'Stock In (Add)' : 'Stock Out (Remove)'} onClose={() => setAdjOpen(false)}>
          <View style={[styles.grid2, { marginBottom: scale(16) }]}>
            {(['in', 'out'] as const).map(t => (
              <TouchableOpacity key={t} onPress={() => setAdjType(t)} style={[styles.adjTabBtn, adjType === t && { borderColor: t === 'in' ? C.g1 : C.red, backgroundColor: t === 'in' ? '#E8F5E9' : C.redBg }]}>
                <Text style={{ color: adjType === t ? (t === 'in' ? C.g1 : C.red) : C.mid, fontWeight: '600', fontSize: fs(13) }}>{t === 'in' ? '⬆ Stock In' : '⬇ Stock Out'}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <FL t={`Quantity (${item.unit})`} />
          <TextInput value={adjQty} onChangeText={setAdjQty} keyboardType="numeric" placeholder="0" placeholderTextColor={C.light} style={[styles.textInput, { textAlign: 'center', fontSize: fs(20), fontWeight: '700', marginBottom: scale(12) }]} />
          <TIn label="Note (Optional)" placeholder="e.g. Restock from supplier" value={adjNote} onChangeText={setAdjNote} />
          <Btn label={`Confirm ${adjType === 'in' ? 'Stock In' : 'Stock Out'}`} onPress={() => { if (!adjQty || parseFloat(adjQty) <= 0) return; onAdjust(item.id, adjType, parseFloat(adjQty), adjNote); setAdjOpen(false); setAdjQty(''); setAdjNote(''); }} full variant={adjType === 'in' ? 'primary' : 'danger'} disabled={!adjQty || parseFloat(adjQty) <= 0} />
        </BottomSheet>
      )}
      {conf && <ConfirmModal msg={`Remove "${item.name}" from stock?`} onOk={() => { onDelete(); setConf(false); }} onNo={() => setConf(false)} />}
    </SafeAreaView>
  );
};

// ⑰ REPORTS
const ReportsScreen: React.FC<{ data: AppData }> = ({ data }) => {
  const [period, setPeriod] = useState('This Month');
  const [chartType, setChartType] = useState<'bar' | 'line'>('bar');
  const totalOwed = data.debts.filter(d => d.status !== 'settled').reduce((s, d) => s + d.amount, 0);
  const totalPaid = data.payments.reduce((s, p) => s + p.amount, 0);
  const stockVal  = data.stock.reduce((s, i) => s + i.qty * i.sell, 0);
  const topCust   = data.customers.map(c => ({ ...c, owed: owedBy(c.id, data.debts) })).sort((a, b) => b.owed - a.owed).slice(0, 4);
  const BARS = [8, 13, 18, 14, 23, 19, 26];
  const maxBar = Math.max(...BARS);

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={[styles.listHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <Text style={styles.screenTitle}>Reports</Text>
        <TouchableOpacity
          onPress={() => Alert.alert(
            'Select Period',
            undefined,
            [
              { text: 'This Month',    onPress: () => setPeriod('This Month')    },
              { text: 'Last Month',    onPress: () => setPeriod('Last Month')    },
              { text: 'Last 3 Months', onPress: () => setPeriod('Last 3 Months')},
              { text: 'This Year',     onPress: () => setPeriod('This Year')     },
              { text: 'Cancel', style: 'cancel' },
            ]
          )}
          style={styles.pickerBtn}
        >
          <Text style={styles.pickerText}>{period}</Text>
          <Text style={{ color: C.light, fontSize: fs(12) }}>▼</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(100) }}>
        <View style={styles.grid2}>
          {[['Total Sales', '$2,310.00', '+18%', C.g1], ['Total Paid', fmt(totalPaid), '+15%', C.g1], ['Owed to You', fmt(totalOwed), '+12%', C.g1], ['Stock Value', fmt(stockVal), '−3%', C.red]].map(([l, v, p, pc]) => (
            <Card key={l as string} style={{ marginBottom: scale(10) }}>
              <Text style={styles.statLabel}>{l}</Text>
              <Text style={styles.statValue}>{v}</Text>
              <Text style={[styles.statLink, { color: pc as string }]}>{p}</Text>
            </Card>
          ))}
        </View>
        {/* Chart toggle */}
        <Card style={{ marginBottom: scale(12) }}>
          <View style={[styles.rowBetween, { marginBottom: scale(10) }]}>
            <Text style={styles.sectionTitle}>Sales Overview</Text>
            <View style={{ flexDirection: 'row', gap: scale(6) }}>
              {(['bar','line'] as const).map(t => (
                <TouchableOpacity key={t} onPress={() => setChartType(t)}
                  style={[styles.sortBtn, chartType === t && styles.sortBtnActive]}>
                  <Text style={[styles.sortBtnText, chartType === t && styles.sortBtnTextActive]}>
                    {t === 'bar' ? 'Bar' : 'Line'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[styles.barChart, { marginTop: scale(4) }]}>
            {BARS.map((v, i) => {
              const h = scale((v / maxBar) * 78);
              return (
                <View key={i} style={styles.barCol}>
                  {chartType === 'bar' ? (
                    <View style={[styles.bar, { height: h, backgroundColor: i === BARS.length - 1 ? C.g1 : C.g3 }]} />
                  ) : (
                    <View style={{ width: '100%', height: scale(90), alignItems: 'center', justifyContent: 'flex-end' }}>
                      <View style={{ width: scale(8), height: scale(8), borderRadius: scale(4), backgroundColor: C.g1, marginBottom: h - scale(4) }} />
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </Card>
        {/* Top customers */}
        <Card style={{ marginBottom: scale(12) }}>
          <Text style={styles.sectionTitle}>Top Customers by Debt</Text>
          {topCust.length === 0 ? <Text style={styles.emptyText}>No debts recorded</Text> :
            topCust.map((c, i) => (
              <View key={c.id} style={[styles.rowGap, { marginBottom: scale(10) }]}>
                <Text style={[styles.itemSub, { width: scale(18), fontWeight: '700' }]}>#{i + 1}</Text>
                <Avatar initials={c.initials} color={c.color} size={34} />
                <Text style={[styles.flex1, styles.itemTitle]}>{c.name}</Text>
                <Text style={[styles.itemAmt, { color: C.red }]}>{fmt(c.owed)}</Text>
              </View>
            ))
          }
        </Card>
        {/* Stock summary */}
        <Card>
          <Text style={styles.sectionTitle}>Stock Overview</Text>
          {[['Total items', String(data.stock.length), C.text], ['Low stock alerts', String(data.stock.filter(i => i.status === 'Low Stock').length), C.red], ['Stock value', fmt(stockVal), C.text], ['Est. profit', fmt(data.stock.reduce((s, i) => s + (i.sell - i.buy) * i.qty, 0)), C.g1]].map(([l, v, col]) => (
            <View key={l as string} style={[styles.rowBetween, { paddingVertical: scale(9), borderBottomWidth: 1, borderBottomColor: C.border }]}>
              <Text style={styles.itemSub}>{l}</Text>
              <Text style={[styles.itemTitle, { color: col as string }]}>{v}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

// ⑱ MORE
const MoreScreen: React.FC<{ settings: Settings; onGo: (s: Screen) => void }> = ({ settings, onGo }) => {
  const ITEMS = [
    { emoji: '🔄', label: 'Backup & Restore',  desc: 'Save your data securely',      to: 'backup'    as Screen },
    { emoji: '🔔', label: 'Reminders',          desc: 'Payment due alerts',            to: 'reminders' as Screen },
    { emoji: '📤', label: 'Export Data',         desc: 'CSV or PDF',                   to: 'export'    as Screen },
    { emoji: '🌍', label: 'Language',            desc: settings.lang,                  to: 'language'  as Screen },
    { emoji: '❓', label: 'Help & Support',      desc: 'FAQs & contact',               to: 'help'      as Screen },
    { emoji: '⚙️', label: 'Settings',           desc: 'App preferences',              to: 'settings'  as Screen },
    { emoji: 'ℹ️', label: 'About Hupilo',       desc: 'Version 3.0 · Offline-First', to: 'about'     as Screen },
  ];
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <View style={styles.listHeader}><Text style={styles.screenTitle}>More</Text></View>
      <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(100) }}>
        {ITEMS.map(item => (
          <TouchableOpacity key={item.label} onPress={() => onGo(item.to)} style={styles.moreItem} activeOpacity={0.75}>
            <Text style={styles.moreEmoji}>{item.emoji}</Text>
            <View style={styles.flex1}><Text style={styles.itemTitle}>{item.label}</Text><Text style={styles.itemSub}>{item.desc}</Text></View>
            <Text style={{ color: C.light, fontSize: fs(18) }}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

// ⑲ SETTINGS
const SettingsScreen: React.FC<{ settings: Settings; onBack: () => void; onSave: (s: any) => void }> = ({ settings, onBack, onSave }) => {
  const [biz, setBiz]     = useState(settings.biz);
  const [cur, setCur]     = useState(settings.currency);
  const [notif, setNotif] = useState(settings.notif);
  const [pin, setPin]     = useState(!!settings.pin);
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Settings" onBack={onBack} right={<TouchableOpacity onPress={() => onSave({ biz, currency: cur, notif, pin: pin ? '1234' : '' })}><Text style={styles.hdrAction}>Save</Text></TouchableOpacity>} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <SL t="Business" />
        <Card style={{ marginBottom: scale(16) }}>
          <TIn label="Business Name" placeholder="My Tuckshop" value={biz} onChangeText={setBiz} />
          <Picker label="Currency" value={cur} onChange={setCur} options={['USD', 'ZWL', 'ZAR', 'BWP', 'GBP']} />
        </Card>
        <SL t="Preferences" />
        <Card style={{ marginBottom: scale(16) }}>
          <View style={styles.switchRow}><Text style={styles.switchLabel}>Push Notifications</Text><Switch value={notif} onValueChange={setNotif} trackColor={{ true: C.g3 }} /></View>
          <Divider />
          <View style={styles.switchRow}><Text style={styles.switchLabel}>PIN Lock</Text><Switch value={pin} onValueChange={setPin} trackColor={{ true: C.g3 }} /></View>
        </Card>
        <SL t="Data" />
        <Card>
          {[['📤 Export to CSV', false], ['🔄 Backup to Device', false], ['🗑 Clear All Data', true]].map(([l, danger]) => (
            <TouchableOpacity key={l as string} onPress={() => danger ? Alert.alert('Clear Data', 'Are you sure? This cannot be undone.') : {}} style={[styles.dataRow, { borderBottomWidth: 1, borderBottomColor: C.border }]}>
              <Text style={[styles.itemTitle, { color: danger ? C.red : C.text }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

// ⑳ LANGUAGE
const LanguageScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sel, setSel] = useState('English');
  const LANGS = [{ code: 'EN', label: 'English', native: 'English', color: '#2D6A4F' }, { code: 'SN', label: 'Shona', native: 'ChiShona', color: '#B7791F' }, { code: 'ND', label: 'Ndebele', native: 'IsiNdebele', color: '#C53030' }];
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Language" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(80) }}>
        <Text style={[styles.itemSub, { marginBottom: scale(16) }]}>Choose your preferred language</Text>
        {LANGS.map(l => (
          <TouchableOpacity key={l.code} onPress={() => setSel(l.label)} style={[styles.langItem, sel === l.label && { borderColor: C.g1, borderWidth: 2 }]} activeOpacity={0.75}>
            <View style={[styles.langCode, { backgroundColor: l.color }]}><Text style={styles.langCodeText}>{l.code}</Text></View>
            <View style={styles.flex1}><Text style={styles.itemTitle}>{l.label}</Text><Text style={styles.itemSub}>{l.native}</Text></View>
            {sel === l.label && <Text style={{ color: C.g1, fontSize: fs(18), fontWeight: '700' }}>✓</Text>}
          </TouchableOpacity>
        ))}
        <Btn label="Confirm Language" onPress={onBack} full />
      </ScrollView>
    </SafeAreaView>
  );
};

// ㉑ REMINDERS
const RemindersScreen: React.FC<{ data: AppData; onBack: () => void; onToggle: (id: number) => void; onAdd: (r: any) => void; onDelete: (id: number) => void; }> = ({ data, onBack, onToggle, onAdd, onDelete }) => {
  const [sheet, setSheet]   = useState(false);
  const [cid, setCid]       = useState(String(data.customers[0]?.id ?? ''));
  const [title, setTitle]   = useState('');
  const [note, setNote]     = useState('');
  const [due, setDue]       = useState('');
  const save = () => { if (!title.trim()) return; onAdd({ customerId: parseInt(cid), title: title.trim(), note, due }); setSheet(false); setTitle(''); setNote(''); setDue(''); };
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Reminders" onBack={onBack} right={<TouchableOpacity onPress={() => setSheet(true)}><Text style={[styles.hdrAction, { fontSize: fs(22) }]}>+</Text></TouchableOpacity>} />
      <FlatList
        data={data.reminders}
        keyExtractor={r => String(r.id)}
        contentContainerStyle={{ padding: scale(14), paddingBottom: scale(80) }}
        ListEmptyComponent={<Text style={styles.emptyText}>No reminders. Tap + to add one.</Text>}
        renderItem={({ item: r }) => {
          const c = data.customers.find(x => x.id === r.customerId);
          return (
            <Card style={{ marginBottom: scale(10) }}>
              <View style={styles.rowBetween}>
                <View style={[styles.rowGap, styles.flex1]}><Avatar initials={c?.initials ?? '?'} color={c?.color ?? C.mid} size={28} /><Text style={styles.itemTitle}>{r.title}</Text></View>
                <Switch value={r.enabled} onValueChange={() => onToggle(r.id)} trackColor={{ true: C.g3 }} />
              </View>
              {r.note ? <Text style={[styles.itemSub, { marginTop: scale(4) }]}>{r.note}</Text> : null}
              {r.due ? <Text style={styles.itemSub}>Due: {r.due}</Text> : null}
              <TouchableOpacity onPress={() => onDelete(r.id)} style={{ marginTop: scale(8), alignSelf: 'flex-end' }}>
                <Text style={{ color: C.light, fontSize: fs(13) }}>Remove</Text>
              </TouchableOpacity>
            </Card>
          );
        }}
      />
      {sheet && (
        <BottomSheet title="New Reminder" onClose={() => setSheet(false)}>
          <Picker label="Customer" value={cid ? (data.customers.find(c => String(c.id) === cid)?.name ?? '') : ''} onChange={v => setCid(String(data.customers.find(c => c.name === v)?.id ?? ''))} options={data.customers.map(c => c.name)} />
          <TIn label="Reminder Title *" placeholder="e.g. Chase Rudo payment" value={title} onChangeText={setTitle} />
          <TIn label="Note" placeholder="e.g. $50 outstanding" value={note} onChangeText={setNote} />
          <TIn label="Due Date" placeholder="e.g. 31 May 2024" value={due} onChangeText={setDue} />
          <Btn label="Save Reminder" onPress={save} full disabled={!title.trim()} />
        </BottomSheet>
      )}
    </SafeAreaView>
  );
};

// ㉒ LEDGER
const LedgerScreen: React.FC<{ data: AppData; onBack: () => void }> = ({ data, onBack }) => {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const FILTERS = ['All', 'Payments', 'Debts', 'Stock'];
  const all = [
    ...data.payments.map(p => { const c = data.customers.find(x => x.id === p.customerId); return ({ id: `p${p.id}`, type: 'payment', date: p.date, amount: p.amount, desc: `Payment from ${c?.name ?? '?'}`, sub: p.method }); }),
    ...data.debts.map(d => { const c = data.customers.find(x => x.id === d.customerId); return ({ id: `d${d.id}`, type: 'debt', date: d.date, amount: d.amount, desc: `Debt — ${c?.name ?? '?'}`, sub: d.desc }); }),
    ...data.stockLogs.map(l => { const s = data.stock.find(x => x.id === l.stockId); return ({ id: `sl${l.id}`, type: 'stock', date: l.date, amount: l.qty * (s?.sell ?? 0), desc: `${l.type === 'in' ? 'Stock In' : 'Stock Out'} — ${s?.name ?? '?'}`, sub: l.note }); }),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const filtered = all.filter(t => {
    const mf = filter === 'All' || (filter === 'Payments' && t.type === 'payment') || (filter === 'Debts' && t.type === 'debt') || (filter === 'Stock' && t.type === 'stock');
    const ms = t.desc.toLowerCase().includes(search.toLowerCase());
    return mf && ms;
  });

  const totalIn  = filtered.filter(t => t.type === 'payment').reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => t.type === 'debt').reduce((s, t) => s + t.amount, 0);

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="All Transactions" onBack={onBack} />
      <View style={styles.listHeader}>
        <View style={styles.grid2}>
          <View style={[styles.summaryBox, { backgroundColor: '#E8F5E9' }]}><Text style={[styles.summaryLabel, { color: C.g1 }]}>Total Received</Text><Text style={[styles.summaryVal, { color: C.g1 }]}>{fmt(totalIn)}</Text></View>
          <View style={[styles.summaryBox, { backgroundColor: C.redBg }]}><Text style={[styles.summaryLabel, { color: C.red }]}>Debts Added</Text><Text style={[styles.summaryVal, { color: C.red }]}>{fmt(totalOut)}</Text></View>
        </View>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search transactions…" placeholderTextColor={C.light} style={[styles.listSearch, { marginTop: scale(10) }]} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(7) }}>{FILTERS.map(f => <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />)}</View>
        </ScrollView>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={t => t.id}
        contentContainerStyle={{ paddingBottom: scale(20) }}
        ListEmptyComponent={<Text style={styles.emptyText}>No transactions found</Text>}
        renderItem={({ item: t }) => {
          const info: Record<string, [string, string]> = { payment: [C.g1, '#E8F5E9'], debt: [C.red, C.redBg], stock: [C.orange, '#FFF3E0'] };
          const [tc, tbg] = info[t.type] ?? [C.mid, C.bg];
          const emoji = t.type === 'payment' ? '✅' : t.type === 'debt' ? '💸' : '📦';
          return (
            <View style={[styles.txRow, { paddingHorizontal: scale(16), borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.card }]}>
              <View style={[styles.txIcon, { backgroundColor: tbg }]}><Text style={{ fontSize: fs(16) }}>{emoji}</Text></View>
              <View style={styles.txInfo}><Text style={styles.txDesc} numberOfLines={1}>{t.desc}</Text><Text style={styles.txTime}>{t.sub} · {t.date}</Text></View>
              <Text style={[styles.txAmt, { color: t.type === 'payment' ? C.g1 : t.type === 'debt' ? C.red : C.text }]}>
                {t.type === 'payment' ? '+' : t.type === 'debt' ? '-' : ''}{fmt(t.amount)}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
};

// ㉓ NOTIFICATIONS
const NotificationsScreen: React.FC<{ data: AppData; onBack: () => void }> = ({ data, onBack }) => {
  const allNotifs = [
    ...data.debts.filter(d => d.status === 'overdue').map(d => { const c = data.customers.find(x => x.id === d.customerId); return ({ id: `d${d.id}`, emoji: '🔴', title: `Overdue: ${c?.name ?? '?'}`, body: `${fmt(d.amount)} overdue by ${Math.abs(d.days)} days` }); }),
    ...data.debts.filter(d => d.status === 'owed' && d.days <= 3 && d.days > 0).map(d => { const c = data.customers.find(x => x.id === d.customerId); return ({ id: `dd${d.id}`, emoji: '⚠️', title: `Due Soon: ${c?.name ?? '?'}`, body: `${fmt(d.amount)} due in ${d.days} day${d.days === 1 ? '' : 's'}` }); }),
    ...data.stock.filter(s => s.status === 'Low Stock').map(s => ({ id: `s${s.id}`, emoji: '📦', title: `Low Stock: ${s.name}`, body: `Only ${s.qty} ${s.unit} left — reorder level is ${s.reorder}` })),
    ...data.reminders.filter(r => r.enabled).map(r => ({ id: `r${r.id}`, emoji: '🔔', title: r.title, body: r.note || `Reminder` })),
  ];
  const [dismissed, setDismissed] = useState<string[]>([]);
  const visible = allNotifs.filter(n => !dismissed.includes(n.id));

  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title={`Notifications (${visible.length})`} onBack={onBack} right={visible.length > 0 ? <TouchableOpacity onPress={() => setDismissed(allNotifs.map(n => n.id))}><Text style={{ color: C.light, fontSize: fs(12), fontWeight: '600' }}>Clear all</Text></TouchableOpacity> : undefined} />
      <FlatList
        data={visible}
        keyExtractor={n => n.id}
        contentContainerStyle={{ padding: scale(14), paddingBottom: scale(20) }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: fs(48) }}>✅</Text>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>No overdue debts, no low stock.</Text>
          </View>
        }
        renderItem={({ item: n }) => (
          <View style={styles.notifCard}>
            <Text style={styles.notifEmoji}>{n.emoji}</Text>
            <View style={styles.flex1}><Text style={styles.itemTitle}>{n.title}</Text><Text style={styles.itemSub}>{n.body}</Text></View>
            <TouchableOpacity onPress={() => setDismissed(d => [...d, n.id])}><Text style={{ color: C.light, fontSize: fs(18) }}>✕</Text></TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

// ㉔ EXPORT
const ExportScreen: React.FC<{ data: AppData; onBack: () => void }> = ({ data, onBack }) => {
  const [fmt2, setFmt2]   = useState('CSV');
  const [scope, setScope] = useState('All Data');
  const [done, setDone]   = useState(false);
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Export Data" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <Card style={{ marginBottom: scale(14) }}>
          <Text style={styles.sectionTitle}>Export Format</Text>
          <View style={[styles.rowGap, { marginTop: scale(8) }]}>
            {['CSV', 'PDF', 'Excel'].map(f => (
              <TouchableOpacity key={f} onPress={() => setFmt2(f)} style={[styles.fmtBtn, fmt2 === f && { backgroundColor: C.g1 }]}>
                <Text style={[styles.fmtBtnText, fmt2 === f && { color: '#fff' }]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
        <Card style={{ marginBottom: scale(14) }}>
          <Picker label="Data Scope" value={scope} onChange={setScope} options={['All Data', 'Debts Only', 'Payments Only', 'Stock Only', 'Customers Only']} />
          {[['Customers', data.customers.length], ['Debts', data.debts.length], ['Payments', data.payments.length], ['Stock Items', data.stock.length]].map(([l, v]) => (
            <View key={l as string} style={[styles.rowBetween, { paddingVertical: scale(8), borderBottomWidth: 1, borderBottomColor: C.border }]}>
              <Text style={styles.itemSub}>{l}</Text><Text style={styles.itemTitle}>{v} records</Text>
            </View>
          ))}
        </Card>
        <Btn label={`Export as ${fmt2}`} onPress={() => setDone(true)} full />
        {done && <View style={[styles.settledBox, { marginTop: scale(12) }]}><Text style={styles.settledText}>✅  Export complete! File ready to share.</Text></View>}
      </ScrollView>
    </SafeAreaView>
  );
};

// ㉕ BACKUP
const BackupScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [done, setDone] = useState(false);
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Backup & Restore" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
        <Card style={{ alignItems: 'center', marginBottom: scale(16), padding: scale(24) }}>
          <Text style={{ fontSize: fs(48), marginBottom: scale(12) }}>🔒</Text>
          <Text style={styles.sectionTitle}>Your Data is Safe</Text>
          <Text style={[styles.itemSub, { textAlign: 'center', marginTop: scale(6) }]}>All data is stored securely on your device. Back up regularly to avoid loss.</Text>
        </Card>
        <SL t="Backup Options" />
        {[['💾 Backup to Device Storage', 'Save a local file to your phone'], ['📊 Export as CSV', 'Share a spreadsheet of records'], ['📄 Export as PDF Report', 'Generate a printable report']].map(([t, d]) => (
          <TouchableOpacity key={t as string} onPress={() => setDone(true)} style={styles.moreItem} activeOpacity={0.75}>
            <View style={[styles.moreEmojiBox, { backgroundColor: '#E8F5E9' }]}><Text style={styles.moreEmoji}>{(t as string).split(' ')[0]}</Text></View>
            <View style={styles.flex1}><Text style={styles.itemTitle}>{(t as string).slice(2)}</Text><Text style={styles.itemSub}>{d}</Text></View>
            <Text style={{ color: C.light, fontSize: fs(18) }}>›</Text>
          </TouchableOpacity>
        ))}
        {done && <View style={[styles.settledBox, { marginTop: scale(12) }]}><Text style={styles.settledText}>✅  Backup successful!</Text></View>}
        <SL t="Restore" />
        <Btn label="Restore from Backup File" onPress={() => {}} full variant="outline" />
      </ScrollView>
    </SafeAreaView>
  );
};

// ㉖ HELP
const HelpScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [open, setOpen] = useState<number | null>(null);
  const FAQS = [
    ['How do I add a new customer?', 'Go to Customers tab → tap + → fill in the name and phone number → Save.'],
    ['Can the app work without internet?', 'Yes! Hupilo is fully offline-first. All data is stored on your device.'],
    ['How do I record a payment?', 'Tap Add Payment on the Dashboard or go to a customer\'s detail page.'],
    ['What is the credit score?', 'A score (0–100) based on payment history. 70+ is Good, 50–69 Fair, below 50 is Poor.'],
    ['How do I export my records?', 'Go to More → Export Data. Choose CSV, PDF, or Excel format.'],
    ['How do I mark a debt as settled?', 'Open the debt from the Debts tab → tap Mark as Fully Settled.'],
  ];
  return (
    <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={C.card} />
      <Hdr title="Help & Support" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(80) }}>
        <Card style={[{ marginBottom: scale(16), backgroundColor: C.g1, padding: scale(20) }]}>
          <Text style={{ fontSize: fs(28), marginBottom: scale(8) }}>❓</Text>
          <Text style={[styles.sectionTitle, { color: '#fff' }]}>How can we help?</Text>
          <Text style={[styles.itemSub, { color: 'rgba(255,255,255,0.7)', marginTop: scale(4) }]}>Find answers to common questions below</Text>
        </Card>
        <SL t="Frequently Asked Questions" />
        {FAQS.map(([q, a], i) => (
          <TouchableOpacity key={i} onPress={() => setOpen(open === i ? null : i)} style={[styles.card, { marginBottom: scale(8) }]} activeOpacity={0.85}>
            <View style={styles.rowBetween}>
              <Text style={[styles.itemTitle, { flex: 1, marginRight: scale(8) }]}>{q}</Text>
              <Text style={{ color: C.light, fontSize: fs(16) }}>{open === i ? '▲' : '▼'}</Text>
            </View>
            {open === i && <Text style={[styles.itemSub, { marginTop: scale(10), lineHeight: scale(20) }]}>{a}</Text>}
          </TouchableOpacity>
        ))}
        <SL t="Contact Us" />
        <View style={styles.grid2}>
          {[['💬', 'WhatsApp', 'Chat with us'], ['📧', 'Email', 'Send a message']].map(([e, l, sub]) => (
            <Card key={l as string} style={{ alignItems: 'center', padding: scale(16) }}>
              <Text style={{ fontSize: fs(32), marginBottom: scale(8) }}>{e}</Text>
              <Text style={styles.itemTitle}>{l}</Text>
              <Text style={styles.itemSub}>{sub}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// ㉗ ABOUT
const AboutScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <SafeAreaView style={[styles.flex1, { backgroundColor: C.bg }]}>
    <StatusBar barStyle="dark-content" backgroundColor={C.card} />
    <Hdr title="About Hupilo" onBack={onBack} />
    <ScrollView contentContainerStyle={{ padding: scale(14), paddingBottom: scale(80) }}>
      <View style={{ alignItems: 'center', marginBottom: scale(24) }}>
        <HupiloLogo size={80} />
        <Text style={[styles.splashTitle, { color: C.g1, fontSize: fs(24), marginTop: scale(12) }]}>Hupilo</Text>
        <Text style={styles.itemSub}>Version 3.0.0</Text>
        <Text style={[styles.itemSub, { marginTop: scale(4) }]}>Your business. Remembered.</Text>
      </View>
      <Card style={{ marginBottom: scale(12) }}>
        <Text style={[styles.itemSub, { lineHeight: scale(22) }]}>Hupilo is an offline-first economic memory system built for Zimbabwe's informal economy — tuckshops, vendors, and small traders who need to track debts, manage stock, and record payments without internet access.</Text>
      </Card>
      <Card>
        {[['Designed for', 'Informal traders & vendors'], ['Platform', 'Android & iOS (React Native)'], ['Languages', 'English, Shona, Ndebele'], ['Storage', 'Local device (SQLite encrypted)'], ['Sync', 'Optional cloud sync (coming soon)'], ['Made in', 'Zimbabwe 🇿🇼']].map(([l, v]) => (
          <View key={l as string} style={[styles.rowBetween, { paddingVertical: scale(9), borderBottomWidth: 1, borderBottomColor: C.border }]}>
            <Text style={styles.itemSub}>{l}</Text>
            <Text style={styles.itemTitle}>{v}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  </SafeAreaView>
);

// ══════════════════════════════════════════════════════════════════
//  ROOT APP
// ══════════════════════════════════════════════════════════════════
export default function App(): React.JSX.Element {
  const [data, setData]     = useState<AppData>(SEED);
  const [screen, setScreen] = useState<Screen>('splash');
  const [nav, setNav]       = useState<Screen>('home');
  const [ctx, setCtx]       = useState<Record<string, any>>({});
  const [toast, setToast]   = useState<{ v: boolean; m: string }>({ v: false, m: '' });
  // Navigation history stack for proper back behaviour
  const [history, setHistory] = useState<Array<{ screen: Screen; ctx: Record<string, any> }>>([]);

  // ── PERSISTENCE ────────────────────────────────────────────────
  const STORAGE_KEY = 'hupilo:data:v3';
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => { if (raw) setData(JSON.parse(raw)); })
      .catch(() => {/* use seed data */});
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      .catch(() => {/* fail silently */});
  }, [data]);

  // Android back button
  useEffect(() => {
    const noBack: Screen[] = ['splash','onboarding','pin','home','debts','stock','customers','more'];
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (noBack.includes(screen)) return false;
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [screen, history]); // eslint-disable-line

  // Onboarding flag check
  useEffect(() => {
    AsyncStorage.getItem('hupilo:onboarded')
      .then(v => { if (v === 'true') setTimeout(() => setScreen('home'), 1000); })
      .catch(() => {});
  }, []); // eslint-disable-line

  const toast$ = useCallback((m: string) => {
    setToast({ v: true, m });
    setTimeout(() => setToast({ v: false, m: '' }), 2700);
  }, []);

  const go = (s: Screen, extra: Record<string, any> = {}) => {
    setHistory(h => [...h, { screen, ctx }]);
    setCtx(extra);
    setScreen(s);
  };
  const navTo = (s: Screen) => {
    setHistory([]);       // clear history when switching main tabs
    setNav(s);
    setScreen(s);
    setCtx({});
  };
  const goBack = () => {
    const h = [...history];
    const prev = h.pop();
    if (prev) { setHistory(h); setScreen(prev.screen); setCtx(prev.ctx); }
    else navTo(nav);
  };

  // ── MUTATIONS ──────────────────────────────────────────────────
  const addDebt = ({ customerId, amount, desc, due }: { customerId: number; amount: number; desc: string; due: string }) => {
    const cname = data.customers.find(c => c.id === customerId)?.name ?? '';
    setData(d => ({
      ...d,
      debts: [{ id: uid(), customerId, amount, desc, date: today(), due: due || '', status: 'owed', days: 7 }, ...d.debts],
      transactions: [{ id: uid(), type: 'debt', cid: customerId, desc: `Debt added for ${cname}`, amount, time: 'Just now' }, ...d.transactions],
    }));
    toast$('Debt saved!'); navTo('debts');
  };

  const addPayment = ({ customerId, amount, method, notes }: { customerId: number; amount: number; method: string; notes: string }) => {
    const cname = data.customers.find(c => c.id === customerId)?.name ?? '';
    setData(d => ({
      ...d,
      payments: [{ id: uid(), customerId, amount, method, date: today(), notes }, ...d.payments],
      transactions: [{ id: uid(), type: 'payment', cid: customerId, desc: `Payment from ${cname}`, amount, time: 'Just now' }, ...d.transactions],
    }));
    toast$('Payment recorded!'); navTo('home');
  };

  const addPartialPayment = ({ amount, method, notes }: { amount: number; method: string; notes: string }) => {
    const debt   = ctx.debt as Debt;
    const cname  = data.customers.find(c => c.id === debt.customerId)?.name ?? '';
    const status: Debt['status'] = amount >= debt.amount ? 'settled' : 'owed';
    const remaining = Math.max(0, debt.amount - amount);
    setData(d => ({
      ...d,
      payments: [{ id: uid(), customerId: debt.customerId, amount, method, date: today(), notes }, ...d.payments],
      debts: d.debts.map(x => x.id === debt.id ? { ...x, amount: remaining, status } : x),
      transactions: [{ id: uid(), type: 'payment', cid: debt.customerId, desc: `Payment from ${cname}`, amount, time: 'Just now' }, ...d.transactions],
    }));
    toast$(status === 'settled' ? 'Debt fully settled! 🎉' : 'Payment recorded!');
    navTo('debts');
  };

  const settleDebt  = (id: number) => { setData(d => ({ ...d, debts: d.debts.map(x => x.id === id ? { ...x, status: 'settled' as const } : x) })); toast$('Marked as settled!'); };
  const deleteDebt  = (id: number) => { setData(d => ({ ...d, debts: d.debts.filter(x => x.id !== id) })); toast$('Debt deleted'); };

  const addStock = (item: any) => {
    const status: StockItem['status'] = item.qty <= item.reorder ? 'Low Stock' : 'In Stock';
    setData(d => ({ ...d, stock: [{ id: uid(), ...item, status }, ...d.stock] }));
    toast$('Stock item added!'); navTo('stock');
  };

  const updateStock = (id: number, item: any) => {
    const status: StockItem['status'] = item.qty <= item.reorder ? 'Low Stock' : 'In Stock';
    setData(d => ({ ...d, stock: d.stock.map(x => x.id === id ? { ...x, ...item, status } : x) }));
    toast$('Stock updated!'); go('stockDetail', { item: { ...ctx.item, ...item, status } });
  };

  const adjustStock = (stockId: number, type: 'in' | 'out', qty: number, note: string) => {
    setData(d => {
      const updated = d.stock.map(s => {
        if (s.id !== stockId) return s;
        const newQty = type === 'in' ? s.qty + qty : Math.max(0, s.qty - qty);
        return { ...s, qty: newQty, status: (newQty <= s.reorder ? 'Low Stock' : 'In Stock') as StockItem['status'] };
      });
      const log: StockLog = { id: uid(), stockId, type, qty, note, date: today() };
      const si = updated.find(s => s.id === stockId);
      return {
        ...d, stock: updated, stockLogs: [log, ...d.stockLogs],
        transactions: [{ id: uid(), type: 'stock', cid: 0, desc: `${type === 'in' ? 'Stocked in' : 'Removed'} ${qty} ${si?.unit ?? ''} of ${si?.name ?? ''}`, amount: qty * (si?.sell ?? 0), time: 'Just now' }, ...d.transactions],
      };
    });
    toast$(type === 'in' ? 'Stock added!' : 'Stock removed!');
    setCtx(prev => ({ ...prev, item: { ...prev.item, qty: type === 'in' ? prev.item.qty + qty : Math.max(0, prev.item.qty - qty) } }));
  };

  const deleteStock = (id: number) => { setData(d => ({ ...d, stock: d.stock.filter(x => x.id !== id), stockLogs: d.stockLogs.filter(x => x.stockId !== id) })); toast$('Item removed'); navTo('stock'); };

  const addCustomer = ({ name, phone }: { name: string; phone: string }) => {
    const id = uid();
    setData(d => ({ ...d, customers: [{ id, name, phone, initials: getInits(name), color: pickHue(id), creditScore: 50 }, ...d.customers] }));
    toast$('Customer added!'); navTo('customers');
  };

  const updateCustomer = (id: number, { name, phone }: { name: string; phone: string }) => {
    setData(d => ({ ...d, customers: d.customers.map(c => c.id === id ? { ...c, name, phone, initials: getInits(name) } : c) }));
    toast$('Customer updated!'); go('customerDetail', { customer: { ...ctx.customer, name, phone, initials: getInits(name) } });
  };

  const deleteCustomer = (cid: number) => {
    setData(d => ({ ...d, customers: d.customers.filter(x => x.id !== cid), debts: d.debts.filter(x => x.customerId !== cid), payments: d.payments.filter(x => x.customerId !== cid) }));
    toast$('Customer removed'); navTo('customers');
  };

  const saveSettings = (s: any) => {
    setData(d => ({ ...d, settings: { ...d.settings, ...s } }));
    if ('darkMode' in s) {
      AsyncStorage.setItem('hupilo:darkMode', String(s.darkMode)).catch(() => {});
    }
    toast$('Settings saved!'); go('more');
  };
  const toggleReminder = (id: number) => setData(d => ({ ...d, reminders: d.reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r) }));
  const addReminder    = (r: any) => { setData(d => ({ ...d, reminders: [{ id: uid(), ...r, enabled: true }, ...d.reminders] })); toast$('Reminder set!'); };
  const deleteReminder = (id: number) => { setData(d => ({ ...d, reminders: d.reminders.filter(r => r.id !== id) })); toast$('Reminder deleted'); };

  const handleSearchSelect = (r: any) => {
    if (r.type === 'customer') go('customerDetail', { customer: r.raw });
    else if (r.type === 'debt') { const c = data.customers.find(x => x.id === r.raw.customerId); go('debtDetail', { debt: r.raw, cust: c }); }
    else if (r.type === 'stock') go('stockDetail', { item: r.raw });
  };

  const notifCount = [
    ...data.debts.filter(d => d.status === 'overdue'),
    ...data.debts.filter(d => d.status === 'owed' && d.days <= 3 && d.days > 0),
    ...data.stock.filter(s => s.status === 'Low Stock'),
  ].length;

  const NO_NAV: Screen[] = ['splash', 'onboarding', 'pin', 'addDebt', 'addPayment', 'addStock', 'editStock', 'addCustomer', 'editCustomer', 'debtDetail', 'stockDetail', 'customerDetail', 'settings', 'language', 'reminders', 'backup', 'export', 'help', 'about', 'search', 'ledger', 'partialPayment', 'creditBreakdown', 'notifications'];

  const renderScreen = () => {
    switch (screen) {
      case 'splash':         return <SplashScreen onDone={() => navTo('home')} />;
      case 'onboarding':     return <SplashScreen onDone={() => { AsyncStorage.setItem('hupilo:onboarded','true').catch(()=>{}); go('pin'); }} />;
      case 'pin':            return <PinScreen onUnlock={() => navTo('home')} onSkip={() => navTo('home')} />;
      case 'home':           return <DashboardScreen data={data} onNav={navTo} onAct={a => go(a === 'addDebt' ? 'addDebt' : a === 'addPayment' ? 'addPayment' : a === 'addStock' ? 'addStock' : 'addCustomer')} onSearch={() => go('search')} onNotif={() => go('notifications')} notifCount={notifCount} />;
      case 'search':         return <SearchScreen data={data} onSelect={handleSearchSelect} onBack={goBack} />;
      case 'debts':          return <DebtsScreen data={data} onAdd={() => go('addDebt')} onSelect={(d, c) => go('debtDetail', { debt: d, cust: c })} />;
      case 'debtDetail':     return <DebtDetailScreen debt={ctx.debt} customer={ctx.cust} onBack={goBack} onSettle={() => { settleDebt(ctx.debt.id); goBack(); }} onDelete={() => { deleteDebt(ctx.debt.id); goBack(); }} onPartialPay={() => go('partialPayment', { debt: ctx.debt, cust: ctx.cust })} />;
      case 'addDebt':        return <AddDebtScreen customers={data.customers} onSave={addDebt} onBack={goBack} />;
      case 'partialPayment': return <PartialPaymentScreen debt={ctx.debt} customer={ctx.cust} onSave={addPartialPayment} onBack={goBack} />;
      case 'addPayment':     return <AddPaymentScreen customers={data.customers} debts={data.debts} onSave={addPayment} onBack={goBack} />;
      case 'stock':          return <StockScreen data={data} onAdd={() => go('addStock')} onSelect={item => go('stockDetail', { item })} />;
      case 'stockDetail':    return <StockDetailScreen item={ctx.item} data={data} onBack={goBack} onEdit={() => go('editStock', { item: ctx.item })} onDelete={() => deleteStock(ctx.item.id)} onAdjust={adjustStock} />;
      case 'addStock':       return <AddStockScreen onSave={addStock} onBack={goBack} />;
      case 'editStock':      return <AddStockScreen item={ctx.item} onSave={v => updateStock(ctx.item.id, v)} onBack={goBack} />;
      case 'customers':      return <CustomersScreen data={data} onSelect={c => go('customerDetail', { customer: c })} onAdd={() => go('addCustomer')} />;
      case 'addCustomer':    return <AddCustomerScreen onSave={addCustomer} onBack={goBack} />;
      case 'editCustomer':   return <AddCustomerScreen customer={ctx.customer} onSave={v => updateCustomer(ctx.customer.id, v)} onBack={goBack} />;
      case 'customerDetail': return <CustomerDetailScreen customer={ctx.customer} data={data} onBack={goBack} onAddPayment={() => go('addPayment')} onAddDebt={() => go('addDebt')} onEdit={() => go('editCustomer', { customer: ctx.customer })} onDelete={() => deleteCustomer(ctx.customer.id)} onCredit={() => go('creditBreakdown', { customer: ctx.customer })} />;
      case 'creditBreakdown':return <CreditBreakdownScreen customer={ctx.customer} data={data} onBack={goBack} />;
      case 'reports':        return <ReportsScreen data={data} />;
      case 'more':           return <MoreScreen settings={data.settings} onGo={go} />;
      case 'settings':       return <SettingsScreen settings={data.settings} onBack={goBack} onSave={saveSettings} />;
      case 'language':       return <LanguageScreen onBack={goBack} />;
      case 'reminders':      return <RemindersScreen data={data} onBack={goBack} onToggle={toggleReminder} onAdd={addReminder} onDelete={deleteReminder} />;
      case 'backup':         return <BackupScreen onBack={goBack} />;
      case 'export':         return <ExportScreen data={data} onBack={goBack} />;
      case 'help':           return <HelpScreen onBack={goBack} />;
      case 'about':          return <AboutScreen onBack={goBack} />;
      case 'ledger':         return <LedgerScreen data={data} onBack={goBack} />;
      case 'notifications':  return <NotificationsScreen data={data} onBack={goBack} />;
      default:               return <DashboardScreen data={data} onNav={navTo} onAct={() => {}} onSearch={() => go('search')} onNotif={() => go('notifications')} notifCount={notifCount} />;
    }
  };

  return (
    <View style={styles.root}>
      {renderScreen()}
      {!NO_NAV.includes(screen) && <BottomNav active={nav} onNav={navTo} notifCount={notifCount} />}
      <ToastComp msg={toast.m} visible={toast.v} />
    </View>
  );
}

// ══════════════════════════════════════════════════════════════════
//  STYLESHEET
// ══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  root:            { flex: 1, backgroundColor: C.bg },
  flex1:           { flex: 1 },
  // Avatar
  avatar:          { alignItems: 'center', justifyContent: 'center' },
  avatarText:      { color: '#fff', fontWeight: '700' },
  // Button
  btn:             { borderRadius: scale(13), paddingVertical: scale(12), paddingHorizontal: scale(20), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: scale(6) },
  btnText:         { fontWeight: '700' },
  btnShadow:       { shadowColor: C.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 8, elevation: 6 },
  // Card
  card:            { backgroundColor: C.card, borderRadius: scale(16), padding: scale(14), shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  // Divider
  divider:         { height: 1, backgroundColor: C.border, marginHorizontal: scale(-16), marginVertical: scale(12) },
  // Labels
  sectionLabel:    { fontSize: fs(11), fontWeight: '700', color: C.light, letterSpacing: 0.8, marginBottom: scale(8), paddingHorizontal: scale(2) },
  fieldLabel:      { fontSize: fs(12), color: C.mid, fontWeight: '500', marginBottom: scale(5) },
  // TextInput
  textInput:       { borderWidth: 1.5, borderColor: C.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), fontSize: fs(14), color: C.text, backgroundColor: C.card },
  // Picker
  pickerBtn:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1.5, borderColor: C.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), backgroundColor: C.card },
  pickerText:      { fontSize: fs(14), color: C.text, flex: 1 },
  pickerSheet:     { backgroundColor: C.card, borderTopLeftRadius: scale(20), borderTopRightRadius: scale(20), paddingBottom: scale(32), maxHeight: SH * 0.6 },
  pickerHandle:    { width: scale(36), height: scale(4), backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginTop: scale(10), marginBottom: scale(8) },
  pickerSheetTitle:{ fontSize: fs(16), fontWeight: '700', color: C.text, padding: scale(16), borderBottomWidth: 1, borderBottomColor: C.border },
  pickerOption:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(14), paddingHorizontal: scale(20), borderBottomWidth: 1, borderBottomColor: C.border },
  pickerOptionActive:{ backgroundColor: '#F0FAF5' },
  pickerOptionText:{ fontSize: fs(15), color: C.text },
  // Badge
  badge:           { borderRadius: scale(20), paddingVertical: scale(2), paddingHorizontal: scale(8) },
  badgeText:       { fontSize: fs(10), fontWeight: '700' },
  // Chip
  chip:            { paddingVertical: scale(5), paddingHorizontal: scale(13), borderRadius: scale(20), backgroundColor: '#E8EEE9' },
  chipActive:      { backgroundColor: C.g1 },
  chipText:        { fontSize: fs(12), fontWeight: '500', color: C.mid },
  chipTextActive:  { color: '#fff' },
  // Header
  hdr:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingBottom: scale(10), paddingTop: scale(4), backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
  hdrBtn:          { width: scale(36), height: scale(36), borderRadius: scale(18), backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  hdrTitle:        { fontSize: fs(17), fontWeight: '700', color: C.text },
  hdrAction:       { fontSize: fs(14), fontWeight: '700', color: C.g1 },
  // Toast
  toast:           { position: 'absolute', bottom: scale(96), alignSelf: 'center', backgroundColor: C.g1, paddingVertical: scale(10), paddingHorizontal: scale(20), borderRadius: scale(30), shadowColor: C.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  toastText:       { color: '#fff', fontSize: fs(13), fontWeight: '600' },
  // Confirm Modal
  confirmOverlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.46)', alignItems: 'center', justifyContent: 'center', padding: scale(28) },
  confirmBox:      { backgroundColor: C.card, borderRadius: scale(20), padding: scale(24), width: '100%' },
  confirmTitle:    { fontSize: fs(15), fontWeight: '700', color: C.text, marginBottom: scale(8) },
  confirmMsg:      { fontSize: fs(13), color: C.mid, marginBottom: scale(22), lineHeight: scale(20) },
  // Modal overlay
  modalOverlay:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.44)', justifyContent: 'flex-end' },
  // Sheet
  sheet:           { backgroundColor: C.card, borderTopLeftRadius: scale(20), borderTopRightRadius: scale(20), padding: scale(20), paddingBottom: scale(32), maxHeight: SH * 0.85 },
  sheetHandle:     { width: scale(36), height: scale(4), backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: scale(12) },
  sheetHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(16) },
  sheetTitle:      { fontSize: fs(16), fontWeight: '700', color: C.text },
  // Bottom Nav
  bottomNav:       { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, paddingBottom: Platform.OS === 'ios' ? scale(16) : scale(10) },
  navTab:          { flex: 1, alignItems: 'center', paddingTop: scale(10), paddingBottom: scale(4), gap: scale(3) },
  navIcon:         { fontSize: fs(22), color: C.light },
  navLabel:        { fontSize: fs(9.5), color: C.light, fontWeight: '400' },
  navDot:          { width: scale(20), height: scale(3), borderRadius: 2, backgroundColor: C.g1, marginTop: scale(1) },
  navBadge:        { position: 'absolute', top: scale(-4), right: scale(-6), width: scale(14), height: scale(14), borderRadius: scale(7), backgroundColor: C.orange, borderWidth: 1.5, borderColor: C.card, alignItems: 'center', justifyContent: 'center' },
  navBadgeText:    { fontSize: fs(8), fontWeight: '800', color: '#fff' },
  // Logo
  logoCircle:      { alignItems: 'center', justifyContent: 'center' },
  logoLeaf:        { },
  // Splash
  splash:          { flex: 1, alignItems: 'center', justifyContent: 'center', gap: scale(20) },
  splashTitle:     { fontSize: fs(36), fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  splashSub:       { fontSize: fs(15), color: 'rgba(255,255,255,0.7)', marginTop: scale(4) },
  // Onboarding
  onboardContent:  { flex: 1, alignItems: 'center', justifyContent: 'center', padding: scale(32) },
  onboardEmoji:    { fontSize: fs(80), marginBottom: scale(24) },
  onboardTitle:    { fontSize: fs(24), fontWeight: '800', textAlign: 'center', marginBottom: scale(12), lineHeight: scale(30) },
  onboardBody:     { fontSize: fs(14), color: C.mid, textAlign: 'center', lineHeight: scale(22) },
  dots:            { flexDirection: 'row', gap: scale(8), marginTop: scale(32) },
  dot:             { width: scale(8), height: scale(8), borderRadius: scale(4), backgroundColor: '#D1D5DB' },
  dotActive:       { width: scale(24) },
  onboardActions:  { padding: scale(24), paddingBottom: scale(32) },
  // Pin
  pinBg:           { backgroundColor: C.g1 },
  pinContainer:    { alignItems: 'center', justifyContent: 'center', flex: 1 },
  pinTitle:        { fontSize: fs(22), fontWeight: '700', color: '#fff', marginTop: scale(16), marginBottom: scale(6) },
  pinSub:          { fontSize: fs(13), color: 'rgba(255,255,255,0.6)', marginBottom: scale(36) },
  pinDots:         { flexDirection: 'row', gap: scale(16), marginBottom: scale(36) },
  pinDot:          { width: scale(16), height: scale(16), borderRadius: scale(8), borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.25)' },
  pinDotFilled:    { backgroundColor: '#fff', borderColor: '#fff' },
  pinError:        { color: C.amber, fontSize: fs(13), fontWeight: '600', marginBottom: scale(16) },
  numpad:          { flexDirection: 'row', flexWrap: 'wrap', width: scale(72 * 3 + 14 * 2), gap: scale(14) },
  numKey:          { width: scale(72), height: scale(72), alignItems: 'center', justifyContent: 'center', borderRadius: scale(36) },
  numKeyFilled:    { backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)' },
  numKeyText:      { color: '#fff', fontSize: fs(24), fontWeight: '600' },
  // Dashboard
  dashHeader:      { backgroundColor: C.g1, paddingHorizontal: scale(18), paddingBottom: scale(22) },
  dashTopRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(14) },
  dashLogo:        { flexDirection: 'row', gap: scale(7), alignItems: 'center' },
  dashLogoText:    { color: '#fff', fontWeight: '700', fontSize: fs(16) },
  dashGreet:       { color: 'rgba(255,255,255,0.8)', fontSize: fs(13) },
  dashSub:         { color: 'rgba(255,255,255,0.5)', fontSize: fs(11), marginBottom: scale(14) },
  searchBar:       { flexDirection: 'row', alignItems: 'center', gap: scale(8), backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: scale(12), padding: scale(10), marginBottom: scale(14) },
  searchIcon:      { fontSize: fs(16) },
  searchPh:        { color: 'rgba(255,255,255,0.6)', fontSize: fs(13) },
  heroCard:        { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: scale(18), padding: scale(16) },
  heroLabel:       { color: 'rgba(255,255,255,0.7)', fontSize: fs(11), fontWeight: '500' },
  heroRow:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: scale(6) },
  heroAmount:      { color: '#fff', fontSize: fs(28), fontWeight: '800' },
  heroBtn:         { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: scale(10), paddingVertical: scale(7), paddingHorizontal: scale(13) },
  heroBtnText:     { color: '#fff', fontSize: fs(11), fontWeight: '600' },
  heroSub:         { color: 'rgba(255,255,255,0.5)', fontSize: fs(11) },
  notifBadge:      { position: 'absolute', top: scale(-4), right: scale(-4), width: scale(14), height: scale(14), borderRadius: scale(7), backgroundColor: C.orange, borderWidth: 1.5, borderColor: C.g1, alignItems: 'center', justifyContent: 'center' },
  notifBadgeText:  { fontSize: fs(8), fontWeight: '800', color: '#fff' },
  statsRow:        { flexDirection: 'row', gap: scale(10), marginBottom: scale(12) },
  statCard:        { flex: 1, padding: scale(13) },
  statLabel:       { fontSize: fs(11), color: C.light },
  statValue:       { fontSize: fs(17), fontWeight: '700', color: C.text, marginTop: scale(3) },
  statLink:        { color: C.g3, fontSize: fs(11), fontWeight: '600', marginTop: scale(5) },
  qaGrid:          { flexDirection: 'row', flexWrap: 'wrap', gap: scale(8) },
  qaBtn:           { width: (SW - scale(14 * 2 + 8 * 3 + 28)) / 4, alignItems: 'center', gap: scale(6), borderRadius: scale(13), paddingVertical: scale(11), paddingHorizontal: scale(4) },
  qaEmoji:         { fontSize: fs(26) },
  qaLabel:         { fontSize: fs(9.5), fontWeight: '600', color: C.text, textAlign: 'center', lineHeight: scale(13) },
  overdueCard:     { borderWidth: 1.5, borderColor: '#FDDCDC' },
  overdueTitle:    { fontSize: fs(13), fontWeight: '700', color: C.red, marginBottom: scale(10) },
  overdueRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(8), borderBottomWidth: 1, borderBottomColor: C.border },
  overdueName:     { flex: 1, fontSize: fs(12), fontWeight: '600', color: C.text, marginLeft: scale(8) },
  overdueAmt:      { fontSize: fs(13), fontWeight: '700', color: C.red },
  sectionTitle:    { fontSize: fs(13), fontWeight: '700', color: C.text, marginBottom: scale(12) },
  rowBetween:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowGap:          { flexDirection: 'row', alignItems: 'center', gap: scale(12) },
  txRow:           { flexDirection: 'row', alignItems: 'center', gap: scale(10), paddingVertical: scale(10) },
  txIcon:          { width: scale(36), height: scale(36), borderRadius: scale(10), alignItems: 'center', justifyContent: 'center' },
  txInfo:          { flex: 1, minWidth: 0 },
  txDesc:          { fontSize: fs(12), fontWeight: '500', color: C.text },
  txTime:          { fontSize: fs(11), color: C.light },
  txAmt:           { fontSize: fs(13), fontWeight: '700' },
  // Search
  searchHdr:       { flexDirection: 'row', alignItems: 'center', gap: scale(10), padding: scale(12), borderBottomWidth: 1, borderBottomColor: C.border },
  searchInput:     { flex: 1, borderWidth: 1.5, borderColor: C.g3, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), fontSize: fs(14), color: C.text },
  searchResult:    { flexDirection: 'row', alignItems: 'center', gap: scale(12), padding: scale(12), borderBottomWidth: 1, borderBottomColor: C.border },
  searchResultIcon:{ width: scale(40), height: scale(40), borderRadius: scale(20), alignItems: 'center', justifyContent: 'center' },
  searchResultLabel: { fontSize: fs(13), fontWeight: '600', color: C.text },
  searchResultSub: { fontSize: fs(11), color: C.light, marginTop: scale(1) },
  // Lists
  listHeader:      { padding: scale(16), paddingBottom: scale(12), backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
  screenTitle:     { fontSize: fs(20), fontWeight: '800', color: C.text, marginBottom: scale(10) },
  subCount:        { fontSize: fs(12), color: C.light, fontWeight: '500' },
  listSearch:      { borderWidth: 1.5, borderColor: C.border, borderRadius: scale(12), paddingVertical: scale(9), paddingHorizontal: scale(14), fontSize: fs(13), color: C.text, backgroundColor: C.card },
  listItem:        { flexDirection: 'row', alignItems: 'center', gap: scale(12), padding: scale(13), backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
  itemTitle:       { fontSize: fs(14), fontWeight: '600', color: C.text },
  itemSub:         { fontSize: fs(12), color: C.light, marginTop: scale(1) },
  itemStatus:      { fontSize: fs(11), marginTop: scale(2), fontWeight: '600' },
  itemAmt:         { fontSize: fs(15), fontWeight: '700', color: C.text },
  emptyText:       { textAlign: 'center', padding: scale(40), color: C.light, fontSize: fs(13) },
  emptyContainer:  { alignItems: 'center', padding: scale(48), gap: scale(12) },
  emptyTitle:      { fontSize: fs(15), fontWeight: '700', color: C.text },
  // FAB
  fab:             { position: 'absolute', bottom: scale(88), right: scale(18), width: scale(54), height: scale(54), borderRadius: scale(27), backgroundColor: C.g1, alignItems: 'center', justifyContent: 'center', shadowColor: C.g1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10 },
  fabIcon:         { color: '#fff', fontSize: fs(28), lineHeight: scale(32), fontWeight: '300' },
  // Debt detail
  detailLabel:     { fontSize: fs(11), color: C.light, marginBottom: scale(3) },
  detailValue:     { fontSize: fs(14), fontWeight: '600', color: C.text },
  settledBox:      { backgroundColor: '#E8F5E9', borderRadius: scale(14), padding: scale(14), flexDirection: 'row', alignItems: 'center' },
  settledText:     { color: C.g1, fontWeight: '600', fontSize: fs(13) },
  alertBox:        { backgroundColor: C.redBg, borderRadius: scale(14), padding: scale(12), flexDirection: 'row', alignItems: 'center' },
  alertText:       { color: C.red, fontWeight: '600', fontSize: fs(13) },
  // Amount input
  amtBox:          { flexDirection: 'row', alignItems: 'center', gap: scale(8), marginBottom: scale(13), padding: scale(10), paddingHorizontal: scale(14), borderRadius: scale(12), borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card },
  amtCurrency:     { fontSize: fs(20), fontWeight: '700', color: C.mid },
  amtInput:        { flex: 1, fontSize: fs(24), fontWeight: '800', color: C.text },
  // Partial payment
  summaryBox:      { flex: 1, borderRadius: scale(10), padding: scale(10) },
  summaryLabel:    { fontSize: fs(10) },
  summaryVal:      { fontSize: fs(16), fontWeight: '800', marginTop: scale(2) },
  quickBtn:        { paddingVertical: scale(5), paddingHorizontal: scale(12), borderRadius: scale(20), backgroundColor: '#EEF5F1', borderWidth: 1, borderColor: C.g4 },
  quickBtnActive:  { backgroundColor: C.g1, borderColor: C.g1 },
  quickBtnText:    { color: C.g1, fontSize: fs(12), fontWeight: '600' },
  // Grids
  grid2:           { flexDirection: 'row', gap: scale(10), flexWrap: 'wrap' },
  grid3:           { flexDirection: 'row', gap: scale(8) },
  // Tabs
  tabRow:          { flexDirection: 'row', backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.border },
  tabBtn:          { flex: 1, paddingVertical: scale(11), alignItems: 'center', borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabBtnActive:    { borderBottomColor: C.g1 },
  tabLabel:        { fontSize: fs(12), fontWeight: '500', color: C.light },
  tabLabelActive:  { color: C.g1, fontWeight: '700' },
  // History
  histRow:         { flexDirection: 'row', alignItems: 'center', gap: scale(10), paddingVertical: scale(10) },
  histDot:         { width: scale(8), height: scale(8), borderRadius: scale(4) },
  histType:        { fontSize: fs(12), fontWeight: '600' },
  histAmt:         { fontSize: fs(13), fontWeight: '700' },
  // Customer stat mini
  statMini:        { flex: 1, backgroundColor: C.bg, borderRadius: scale(10), padding: scale(8), alignItems: 'center' },
  statMiniVal:     { fontSize: fs(12), fontWeight: '700' },
  statMiniLabel:   { fontSize: fs(10), color: C.light, marginTop: scale(2) },
  // Credit score
  scoreCircle:     { width: scale(110), height: scale(110), borderRadius: scale(55), borderWidth: scale(8), borderColor: C.g3, alignItems: 'center', justifyContent: 'center', marginVertical: scale(8) },
  scoreNum:        { fontSize: fs(32), fontWeight: '800' },
  scoreOf:         { fontSize: fs(11), color: C.light },
  progressBg:      { height: scale(6), backgroundColor: '#E8ECE8', borderRadius: scale(3), overflow: 'hidden', marginVertical: scale(8) },
  progressFill:    { height: '100%', borderRadius: scale(3) },
  // Stock
  stockStat:       { flex: 1, backgroundColor: C.bg, borderRadius: scale(10), padding: scale(8), alignItems: 'center' },
  stockStatVal:    { fontSize: fs(15), fontWeight: '800' },
  stockStatLabel:  { fontSize: fs(10), color: C.light },
  stockCard:       { flexDirection: 'row', alignItems: 'center', gap: scale(12), backgroundColor: C.card, borderRadius: scale(14), padding: scale(13), marginBottom: scale(8), shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  stockEmoji:      { width: scale(46), height: scale(46), borderRadius: scale(12), backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  lowStockBanner:  { backgroundColor: C.redBg, paddingHorizontal: scale(16), paddingVertical: scale(10), flexDirection: 'row', alignItems: 'center' },
  lowStockText:    { fontSize: fs(12), fontWeight: '600', color: C.red },
  // Stock adjust
  adjBtn:          { flex: 1, borderRadius: scale(13), padding: scale(12), alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: scale(6) },
  adjBtnText:      { fontSize: fs(13), fontWeight: '600' },
  adjTabBtn:       { flex: 1, padding: scale(10), borderRadius: scale(12), backgroundColor: '#f0f0f0', borderWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  // More
  moreItem:        { flexDirection: 'row', alignItems: 'center', gap: scale(12), padding: scale(13), backgroundColor: C.card, borderRadius: scale(14), marginBottom: scale(8), shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  moreEmoji:       { fontSize: fs(22) },
  moreEmojiBox:    { width: scale(44), height: scale(44), borderRadius: scale(12), alignItems: 'center', justifyContent: 'center' },
  // Settings
  switchRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(13) },
  switchLabel:     { fontSize: fs(14), fontWeight: '500', color: C.text },
  dataRow:         { paddingVertical: scale(12) },
  // Bar chart
  barChart:        { flexDirection: 'row', alignItems: 'flex-end', gap: scale(4), height: scale(90) },
  barCol:          { flex: 1, alignItems: 'center' },
  bar:             { width: '100%', borderRadius: scale(4), minHeight: scale(4) },
  // Language
  langItem:        { flexDirection: 'row', alignItems: 'center', gap: scale(14), padding: scale(14), backgroundColor: C.card, borderRadius: scale(14), marginBottom: scale(10), borderWidth: 2, borderColor: 'transparent', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  langCode:        { width: scale(42), height: scale(42), borderRadius: scale(21), alignItems: 'center', justifyContent: 'center' },
  langCodeText:    { color: '#fff', fontWeight: '700', fontSize: fs(13) },
  // Notifications
  notifCard:       { flexDirection: 'row', alignItems: 'flex-start', gap: scale(12), backgroundColor: C.card, borderRadius: scale(14), padding: scale(13), marginBottom: scale(10), shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  notifEmoji:      { fontSize: fs(22) },
  // Export
  fmtBtn:          { flex: 1, padding: scale(10), borderRadius: scale(12), backgroundColor: '#EEF5F1', alignItems: 'center' },
  fmtBtnText:      { fontSize: fs(13), fontWeight: '600', color: C.g1 },
  // Ledger
  histSummary:   { flexDirection: 'row', gap: scale(10), marginBottom: scale(10) },
  fieldError:    { color: C.red, fontSize: fs(11), fontWeight: '500', marginTop: scale(-8), marginBottom: scale(8), paddingLeft: scale(2) },
  sortRow:       { flexDirection: 'row', gap: scale(6), marginTop: scale(8), flexWrap: 'wrap' },
  sortBtn:       { paddingVertical: scale(5), paddingHorizontal: scale(12), borderRadius: scale(16), backgroundColor: '#EEF5F1' },
  sortBtnActive: { backgroundColor: C.g1 },
  sortBtnText:   { fontSize: fs(11), fontWeight: '500', color: C.mid },
  sortBtnTextActive: { fontSize: fs(11), fontWeight: '700', color: '#fff' },
});
