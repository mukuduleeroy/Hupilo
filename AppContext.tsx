/**
 * AppContext.tsx
 * Global React Context for Hupilo.
 * Provides data, mutations, navigation, and theme to all screens.
 *
 * Usage in a screen:
 *   const { data, addDebt, go, theme } = useApp();
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackHandler } from 'react-native';
import { useAppData, AppData } from './useAppData';
import { useDarkMode, ThemeColors } from './useDarkMode';
import { useToast, ToastState } from './useToast';

// ── Screen type ───────────────────────────────────────────────────
export type Screen =
  | 'splash' | 'onboarding' | 'pin' | 'home' | 'search'
  | 'debts' | 'debtDetail' | 'addDebt' | 'partialPayment'
  | 'addPayment' | 'stock' | 'stockDetail' | 'addStock' | 'editStock'
  | 'customers' | 'addCustomer' | 'editCustomer' | 'customerDetail'
  | 'creditBreakdown' | 'reports' | 'more' | 'settings' | 'language'
  | 'reminders' | 'backup' | 'export' | 'help' | 'about'
  | 'ledger' | 'notifications';

export type CtxMap = Record<string, any>;

// ── Context shape ─────────────────────────────────────────────────
interface AppContextValue {
  // Data
  data: AppData;
  loading: boolean;
  notifCount: number;

  // Navigation
  screen: Screen;
  nav: Screen;           // active bottom-tab
  ctx: CtxMap;
  go: (s: Screen, extra?: CtxMap) => void;
  navTo: (s: Screen) => void;
  goBack: () => void;

  // Theme
  darkMode: boolean;
  toggleDark: () => void;
  theme: ThemeColors;

  // Toast
  toast: ToastState;
  showToast: (msg: string, type?: ToastState['type']) => void;

  // All mutations proxied from useAppData
  addDebt: ReturnType<typeof useAppData>['addDebt'];
  settleDebt: ReturnType<typeof useAppData>['settleDebt'];
  deleteDebt: ReturnType<typeof useAppData>['deleteDebt'];
  partialPayDebt: ReturnType<typeof useAppData>['partialPayDebt'];
  addPayment: ReturnType<typeof useAppData>['addPayment'];
  addStock: ReturnType<typeof useAppData>['addStock'];
  updateStock: ReturnType<typeof useAppData>['updateStock'];
  adjustStock: ReturnType<typeof useAppData>['adjustStock'];
  deleteStock: ReturnType<typeof useAppData>['deleteStock'];
  addCustomer: ReturnType<typeof useAppData>['addCustomer'];
  updateCustomer: ReturnType<typeof useAppData>['updateCustomer'];
  deleteCustomer: ReturnType<typeof useAppData>['deleteCustomer'];
  saveSettings: ReturnType<typeof useAppData>['saveSettings'];
  addReminder: ReturnType<typeof useAppData>['addReminder'];
  toggleReminder: ReturnType<typeof useAppData>['toggleReminder'];
  deleteReminder: ReturnType<typeof useAppData>['deleteReminder'];
}

const AppContext = createContext<AppContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const appData          = useAppData();
  const { darkMode, toggle: toggleDark, theme } = useDarkMode();
  const { toast, show: showToast }              = useToast();

  const [screen, setScreen] = useState<Screen>('splash');
  const [nav, setNav]       = useState<Screen>('home');
  const [ctx, setCtx]       = useState<CtxMap>({});
  const [history, setHistory] = useState<Array<{ screen: Screen; ctx: CtxMap }>>([]);

  // Navigation
  const go = useCallback((s: Screen, extra: CtxMap = {}) => {
    setHistory(h => [...h, { screen, ctx }]);
    setCtx(extra);
    setScreen(s);
  }, [screen, ctx]);

  const navTo = useCallback((s: Screen) => {
    setHistory([]);
    setNav(s);
    setScreen(s);
    setCtx({});
  }, []);

  const goBack = useCallback(() => {
    const h = [...history];
    const prev = h.pop();
    if (prev) { setHistory(h); setScreen(prev.screen); setCtx(prev.ctx); }
    else navTo(nav);
  }, [history, nav, navTo]);

  // Android hardware back
  useEffect(() => {
    const noBack: Screen[] = ['splash','onboarding','pin','home','debts','stock','customers','more','reports'];
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (noBack.includes(screen)) return false;
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [screen, goBack]);

  // Onboarding check
  useEffect(() => {
    AsyncStorage.getItem('hupilo:onboarded')
      .then(v => { if (v === 'true') setTimeout(() => setScreen('home'), 1000); })
      .catch(() => {});
  }, []);

  const value: AppContextValue = {
    data: appData.data,
    loading: appData.loading,
    notifCount: appData.notifCount,
    screen, nav, ctx,
    go, navTo, goBack,
    darkMode, toggleDark, theme,
    toast, showToast,
    addDebt:        appData.addDebt,
    settleDebt:     appData.settleDebt,
    deleteDebt:     appData.deleteDebt,
    partialPayDebt: appData.partialPayDebt,
    addPayment:     appData.addPayment,
    addStock:       appData.addStock,
    updateStock:    appData.updateStock,
    adjustStock:    appData.adjustStock,
    deleteStock:    appData.deleteStock,
    addCustomer:    appData.addCustomer,
    updateCustomer: appData.updateCustomer,
    deleteCustomer: appData.deleteCustomer,
    saveSettings:   appData.saveSettings,
    addReminder:    appData.addReminder,
    toggleReminder: appData.toggleReminder,
    deleteReminder: appData.deleteReminder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// ── Consumer hook ─────────────────────────────────────────────────
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
