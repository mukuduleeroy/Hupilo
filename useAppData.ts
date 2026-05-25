/**
 * useAppData.ts
 * Central state management hook for Hupilo.
 * Handles all data mutations + AsyncStorage persistence.
 */

import { useState, useEffect, useCallback } from 'react';
import { loadAppData, saveAppData } from './storage';
import { todayString, getInitials } from './formatters';
import { pickAvatarColor } from './theme';

// ── Types ──────────────────────────────────────────────────────────
export interface Customer {
  id: number;
  name: string;
  phone: string;
  initials: string;
  color: string;
  creditScore: number;
}

export interface Debt {
  id: number;
  customerId: number;
  amount: number;
  desc: string;
  date: string;
  due: string;
  status: 'owed' | 'overdue' | 'settled';
  days: number;
}

export interface Payment {
  id: number;
  customerId: number;
  amount: number;
  method: string;
  date: string;
  notes: string;
}

export interface StockItem {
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

export interface StockLog {
  id: number;
  stockId: number;
  type: 'in' | 'out';
  qty: number;
  note: string;
  date: string;
}

export interface Transaction {
  id: number;
  type: 'payment' | 'debt' | 'stock';
  cid: number;
  desc: string;
  amount: number;
  time: string;
}

export interface Reminder {
  id: number;
  customerId: number;
  title: string;
  note: string;
  due: string;
  enabled: boolean;
}

export interface Settings {
  biz: string;
  currency: string;
  lang: string;
  pin: string;
  darkMode: boolean;
  notif: boolean;
}

export interface AppData {
  customers:    Customer[];
  debts:        Debt[];
  payments:     Payment[];
  stock:        StockItem[];
  stockLogs:    StockLog[];
  transactions: Transaction[];
  reminders:    Reminder[];
  settings:     Settings;
}

// ── ID generator ──────────────────────────────────────────────────
let _id = 1000;
const nextId = () => ++_id;

// ── Seed data ──────────────────────────────────────────────────────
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
    { id: 1, customerId: 2, title: 'Chase Blessing payment', note: '$320 overdue',   due: '25 May 2024', enabled: true  },
    { id: 2, customerId: 3, title: 'Follow up Tinashe',      note: 'Overdue 2 days', due: '28 May 2024', enabled: false },
  ],
  settings: { biz: 'My Tuckshop', currency: 'USD', lang: 'English', pin: '', darkMode: false, notif: true },
};

// ── Hook ──────────────────────────────────────────────────────────
export function useAppData() {
  const [data, setData]       = useState<AppData>(SEED);
  const [loading, setLoading] = useState(true);

  // Load persisted data on mount
  useEffect(() => {
    (async () => {
      try {
        const saved = await loadAppData<AppData>();
        if (saved) setData(saved);
      } catch {
        // Use seed data if load fails
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Auto-save whenever data changes
  useEffect(() => {
    if (!loading) {
      saveAppData(data).catch(() => {/* fail silently */});
    }
  }, [data, loading]);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData(prev => fn(prev));
  }, []);

  // ── Debt mutations ────────────────────────────────────────────
  const addDebt = useCallback((payload: { customerId: number; amount: number; desc: string; due: string }) => {
    const cname = data.customers.find(c => c.id === payload.customerId)?.name ?? '';
    update(d => ({
      ...d,
      debts: [{ id: nextId(), ...payload, date: todayString(), status: 'owed', days: 7 }, ...d.debts],
      transactions: [{ id: nextId(), type: 'debt', cid: payload.customerId, desc: `Debt added for ${cname}`, amount: payload.amount, time: 'Just now' }, ...d.transactions],
    }));
  }, [data.customers, update]);

  const settleDebt = useCallback((id: number) => {
    update(d => ({ ...d, debts: d.debts.map(x => x.id === id ? { ...x, status: 'settled' as const } : x) }));
  }, [update]);

  const deleteDebt = useCallback((id: number) => {
    update(d => ({ ...d, debts: d.debts.filter(x => x.id !== id) }));
  }, [update]);

  const partialPayDebt = useCallback((debtId: number, amount: number, method: string, notes: string) => {
    const debt  = data.debts.find(d => d.id === debtId);
    const cname = data.customers.find(c => c.id === debt?.customerId)?.name ?? '';
    if (!debt) return;
    const remaining  = Math.max(0, debt.amount - amount);
    const newStatus: Debt['status'] = amount >= debt.amount ? 'settled' : 'owed';
    update(d => ({
      ...d,
      debts:    d.debts.map(x => x.id === debtId ? { ...x, amount: remaining, status: newStatus } : x),
      payments: [{ id: nextId(), customerId: debt.customerId, amount, method, date: todayString(), notes }, ...d.payments],
      transactions: [{ id: nextId(), type: 'payment', cid: debt.customerId, desc: `Payment from ${cname}`, amount, time: 'Just now' }, ...d.transactions],
    }));
  }, [data.debts, data.customers, update]);

  // ── Payment mutations ─────────────────────────────────────────
  const addPayment = useCallback((payload: { customerId: number; amount: number; method: string; notes: string }) => {
    const cname = data.customers.find(c => c.id === payload.customerId)?.name ?? '';
    update(d => ({
      ...d,
      payments: [{ id: nextId(), ...payload, date: todayString() }, ...d.payments],
      transactions: [{ id: nextId(), type: 'payment', cid: payload.customerId, desc: `Payment from ${cname}`, amount: payload.amount, time: 'Just now' }, ...d.transactions],
    }));
  }, [data.customers, update]);

  // ── Stock mutations ───────────────────────────────────────────
  const addStock = useCallback((item: Omit<StockItem, 'id' | 'status'>) => {
    const status: StockItem['status'] = item.qty <= item.reorder ? 'Low Stock' : 'In Stock';
    update(d => ({ ...d, stock: [{ id: nextId(), ...item, status }, ...d.stock] }));
  }, [update]);

  const updateStock = useCallback((id: number, item: Partial<Omit<StockItem, 'id'>>) => {
    update(d => ({
      ...d,
      stock: d.stock.map(s => {
        if (s.id !== id) return s;
        const merged = { ...s, ...item };
        const status: StockItem['status'] = merged.qty <= merged.reorder ? 'Low Stock' : 'In Stock';
        return { ...merged, status };
      }),
    }));
  }, [update]);

  const adjustStock = useCallback((stockId: number, type: 'in' | 'out', qty: number, note: string) => {
    update(d => {
      const updated = d.stock.map(s => {
        if (s.id !== stockId) return s;
        const newQty = type === 'in' ? s.qty + qty : Math.max(0, s.qty - qty);
        return { ...s, qty: newQty, status: (newQty <= s.reorder ? 'Low Stock' : 'In Stock') as StockItem['status'] };
      });
      const si  = updated.find(s => s.id === stockId);
      const log: StockLog = { id: nextId(), stockId, type, qty, note, date: todayString() };
      return {
        ...d, stock: updated, stockLogs: [log, ...d.stockLogs],
        transactions: [{ id: nextId(), type: 'stock', cid: 0, desc: `${type === 'in' ? 'Stocked in' : 'Removed'} ${qty} ${si?.unit ?? ''} of ${si?.name ?? ''}`, amount: qty * (si?.sell ?? 0), time: 'Just now' }, ...d.transactions],
      };
    });
  }, [update]);

  const deleteStock = useCallback((id: number) => {
    update(d => ({ ...d, stock: d.stock.filter(x => x.id !== id), stockLogs: d.stockLogs.filter(x => x.stockId !== id) }));
  }, [update]);

  // ── Customer mutations ────────────────────────────────────────
  const addCustomer = useCallback((payload: { name: string; phone: string }) => {
    const id = nextId();
    update(d => ({
      ...d,
      customers: [{ id, name: payload.name, phone: payload.phone, initials: getInitials(payload.name), color: pickAvatarColor(id), creditScore: 50 }, ...d.customers],
    }));
  }, [update]);

  const updateCustomer = useCallback((id: number, payload: { name: string; phone: string }) => {
    update(d => ({
      ...d,
      customers: d.customers.map(c => c.id === id ? { ...c, ...payload, initials: getInitials(payload.name) } : c),
    }));
  }, [update]);

  const deleteCustomer = useCallback((cid: number) => {
    update(d => ({
      ...d,
      customers: d.customers.filter(x => x.id !== cid),
      debts:     d.debts.filter(x => x.customerId !== cid),
      payments:  d.payments.filter(x => x.customerId !== cid),
    }));
  }, [update]);

  // ── Settings ──────────────────────────────────────────────────
  const saveSettings = useCallback((s: Partial<Settings>) => {
    update(d => ({ ...d, settings: { ...d.settings, ...s } }));
  }, [update]);

  // ── Reminders ─────────────────────────────────────────────────
  const addReminder = useCallback((r: Omit<Reminder, 'id' | 'enabled'>) => {
    update(d => ({ ...d, reminders: [{ id: nextId(), ...r, enabled: true }, ...d.reminders] }));
  }, [update]);

  const toggleReminder = useCallback((id: number) => {
    update(d => ({ ...d, reminders: d.reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r) }));
  }, [update]);

  const deleteReminder = useCallback((id: number) => {
    update(d => ({ ...d, reminders: d.reminders.filter(r => r.id !== id) }));
  }, [update]);

  // ── Derived / computed ────────────────────────────────────────
  const notifCount =
    data.debts.filter(d => d.status === 'overdue').length +
    data.debts.filter(d => d.status === 'owed' && d.days <= 3 && d.days > 0).length +
    data.stock.filter(s => s.status === 'Low Stock').length;

  const owedBy = useCallback((cid: number) =>
    data.debts.filter(d => d.customerId === cid && d.status !== 'settled').reduce((s, d) => s + d.amount, 0),
    [data.debts]);

  const paidBy = useCallback((cid: number) =>
    data.payments.filter(p => p.customerId === cid).reduce((s, p) => s + p.amount, 0),
    [data.payments]);

  return {
    data,
    loading,
    notifCount,
    owedBy,
    paidBy,
    // Mutations
    addDebt,
    settleDebt,
    deleteDebt,
    partialPayDebt,
    addPayment,
    addStock,
    updateStock,
    adjustStock,
    deleteStock,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    saveSettings,
    addReminder,
    toggleReminder,
    deleteReminder,
  };
}
