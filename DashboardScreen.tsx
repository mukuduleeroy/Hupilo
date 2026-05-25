/**
 * DashboardScreen.tsx
 * Home dashboard — overview, quick actions, overdue alerts, transactions.
 * Uses AppContext for all data and navigation.
 */

import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs, Shadow, Radius } from './theme';
import { fmt } from './formatters';
import StatCard from './StatCard';
import ListItem from './ListItem';

const DashboardScreen: React.FC = () => {
  const { data, go, navTo, notifCount } = useApp();
  const [refreshing, setRefreshing] = React.useState(false);

  const pending    = data.debts.filter(d => d.status !== 'settled');
  const totalOwed  = pending.reduce((s, d) => s + d.amount, 0);
  const stockVal   = data.stock.reduce((s, i) => s + i.qty * i.sell, 0);
  const paidMonth  = data.payments.reduce((s, p) => s + p.amount, 0);
  const overdues   = data.debts.filter(d => d.status === 'overdue');

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const QA = [
    { label: 'Add Debt',      emoji: '💰', bg: '#E8F5E9', action: 'addDebt'     },
    { label: 'Add Payment',   emoji: '✅', bg: '#E3F2FD', action: 'addPayment'  },
    { label: 'Add Stock',     emoji: '📦', bg: '#FFF3E0', action: 'addStock'    },
    { label: 'New Customer',  emoji: '👤', bg: '#F3E5F5', action: 'addCustomer' },
  ];

  const txIcons: Record<string, [string, string]> = {
    payment: [Colors.g1, '#E8F5E9'],
    debt:    [Colors.red, Colors.redBg],
    stock:   [Colors.orange, '#FFF3E0'],
  };

  return (
    <View style={s.flex1}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.g1} />
      {/* ── Header ── */}
      <View style={s.header}>
        <SafeAreaView>
          <View style={s.topRow}>
            <Text style={s.menuIcon}>☰</Text>
            <View style={s.logoRow}>
              <Text style={s.leafIcon}>🌿</Text>
              <Text style={s.logoText}>Hupilo</Text>
            </View>
            <TouchableOpacity onPress={() => go('notifications')} style={s.bellWrap}>
              <Text style={s.bellIcon}>🔔</Text>
              {notifCount > 0 && (
                <View style={s.notifBadge}>
                  <Text style={s.notifBadgeText}>{notifCount > 9 ? '9+' : notifCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
          <Text style={s.greeting}>Good morning, {data.settings.biz} 👋</Text>
          <Text style={s.greetingSub}>Here's your business overview</Text>

          {/* Search bar */}
          <TouchableOpacity onPress={() => go('search')} style={s.searchBar}>
            <Text style={s.searchIcon}>🔍</Text>
            <Text style={s.searchPh}>Search customers, debts, stock…</Text>
          </TouchableOpacity>

          {/* Hero card */}
          <View style={s.heroCard}>
            <Text style={s.heroLabel}>Total You Are Owed</Text>
            <View style={s.heroRow}>
              <Text style={s.heroAmt}>{fmt(totalOwed)}</Text>
              <TouchableOpacity onPress={() => navTo('debts')} style={s.heroBtn}>
                <Text style={s.heroBtnText}>View Details</Text>
              </TouchableOpacity>
            </View>
            <Text style={s.heroSub}>
              ▲ 12% this month
              {overdues.length > 0 && (
                <Text style={{ color: Colors.amber }}>  ·  {overdues.length} overdue</Text>
              )}
            </Text>
          </View>
        </SafeAreaView>
      </View>

      {/* ── Body ── */}
      <ScrollView
        style={s.flex1}
        contentContainerStyle={s.body}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.g3} />}
      >
        {/* Stats row */}
        <View style={s.statsRow}>
          <StatCard label="Stock Value"     value={fmt(stockVal)}  onPress={() => navTo('stock')}  style={{ flex: 1 }} />
          <StatCard label="Paid This Month" value={fmt(paidMonth)} onPress={() => go('ledger')} style={{ flex: 1 }} />
        </View>

        {/* Quick actions */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Quick Actions</Text>
          <View style={s.qaGrid}>
            {QA.map(q => (
              <TouchableOpacity key={q.label} onPress={() => go(q.action as any)}
                style={[s.qaBtn, { backgroundColor: q.bg }]} activeOpacity={0.75}>
                <Text style={s.qaEmoji}>{q.emoji}</Text>
                <Text style={s.qaLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Overdue alert */}
        {overdues.length > 0 && (
          <View style={[s.card, s.overdueCard]}>
            <Text style={s.overdueTitle}>🔴  Overdue ({overdues.length})</Text>
            {overdues.map(d => {
              const c = data.customers.find(x => x.id === d.customerId);
              return (
                <TouchableOpacity key={d.id} onPress={() => go('debtDetail', { debt: d, cust: c })}
                  style={s.overdueRow} activeOpacity={0.75}>
                  <Text style={s.overdueAvatar}>{c?.initials ?? '??'}</Text>
                  <Text style={s.overdueName}>{c?.name}</Text>
                  <Text style={s.overdueAmt}>{fmt(d.amount)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Recent transactions */}
        <View style={s.card}>
          <View style={s.rowBetween}>
            <Text style={s.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => go('ledger')}>
              <Text style={{ color: Colors.g3, fontSize: fs(12), fontWeight: '600' }}>See all</Text>
            </TouchableOpacity>
          </View>
          {data.transactions.slice(0, 5).map((t, i, arr) => {
            const [tc, tbg] = txIcons[t.type] ?? [Colors.mid, Colors.bg];
            const emoji     = t.type === 'payment' ? '✅' : t.type === 'debt' ? '💸' : '📦';
            const isLast    = i === arr.slice(0, 5).length - 1;
            return (
              <View key={t.id} style={[s.txRow, !isLast && s.txBorder]}>
                <View style={[s.txIcon, { backgroundColor: tbg }]}>
                  <Text style={{ fontSize: fs(16) }}>{emoji}</Text>
                </View>
                <View style={s.txInfo}>
                  <Text style={s.txDesc} numberOfLines={1}>{t.desc}</Text>
                  <Text style={s.txTime}>{t.time}</Text>
                </View>
                <Text style={[s.txAmt, { color: t.type === 'payment' ? Colors.g1 : t.type === 'debt' ? Colors.red : Colors.text }]}>
                  {t.type === 'payment' ? '+' : t.type === 'debt' ? '-' : ''}{fmt(t.amount)}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Low stock alert */}
        {data.stock.filter(i => i.status === 'Low Stock').length > 0 && (
          <TouchableOpacity onPress={() => navTo('stock')} style={[s.card, { backgroundColor: '#FFF3E0', borderWidth: 1, borderColor: Colors.orange }]} activeOpacity={0.8}>
            <Text style={{ color: Colors.orange, fontWeight: '700', fontSize: fs(13) }}>
              📦  {data.stock.filter(i => i.status === 'Low Stock').length} items running low — tap to restock
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const s = StyleSheet.create({
  flex1:        { flex: 1, backgroundColor: Colors.bg },
  header:       { backgroundColor: Colors.g1, paddingHorizontal: scale(18), paddingBottom: scale(22) },
  topRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(14) },
  menuIcon:     { fontSize: fs(22), color: 'rgba(255,255,255,0.75)' },
  logoRow:      { flexDirection: 'row', alignItems: 'center', gap: scale(7) },
  leafIcon:     { fontSize: fs(20) },
  logoText:     { color: '#fff', fontWeight: '700', fontSize: fs(16) },
  bellWrap:     { position: 'relative' },
  bellIcon:     { fontSize: fs(22) },
  notifBadge:   { position: 'absolute', top: scale(-4), right: scale(-4), minWidth: scale(16), height: scale(16), borderRadius: scale(8), backgroundColor: Colors.orange, borderWidth: 1.5, borderColor: Colors.g1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(2) },
  notifBadgeText: { fontSize: fs(8), fontWeight: '800', color: '#fff' },
  greeting:     { color: 'rgba(255,255,255,0.8)', fontSize: fs(13) },
  greetingSub:  { color: 'rgba(255,255,255,0.5)', fontSize: fs(11), marginBottom: scale(14) },
  searchBar:    { flexDirection: 'row', alignItems: 'center', gap: scale(8), backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: scale(12), padding: scale(10), marginBottom: scale(14) },
  searchIcon:   { fontSize: fs(16) },
  searchPh:     { color: 'rgba(255,255,255,0.6)', fontSize: fs(13) },
  heroCard:     { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: scale(18), padding: scale(16) },
  heroLabel:    { color: 'rgba(255,255,255,0.7)', fontSize: fs(11), fontWeight: '500' },
  heroRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: scale(6) },
  heroAmt:      { color: '#fff', fontSize: fs(28), fontWeight: '800' },
  heroBtn:      { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: scale(10), paddingVertical: scale(7), paddingHorizontal: scale(13) },
  heroBtnText:  { color: '#fff', fontSize: fs(11), fontWeight: '600' },
  heroSub:      { color: 'rgba(255,255,255,0.5)', fontSize: fs(11) },
  body:         { padding: scale(14), paddingBottom: scale(100), gap: scale(12) },
  statsRow:     { flexDirection: 'row', gap: scale(10) },
  card:         { backgroundColor: Colors.card, borderRadius: Radius.lg, padding: scale(14), ...(Shadow.md as object) },
  sectionTitle: { fontSize: fs(13), fontWeight: '700', color: Colors.text, marginBottom: scale(12) },
  rowBetween:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  qaGrid:       { flexDirection: 'row', gap: scale(8) },
  qaBtn:        { flex: 1, alignItems: 'center', gap: scale(6), borderRadius: scale(13), paddingVertical: scale(11), paddingHorizontal: scale(4) },
  qaEmoji:      { fontSize: fs(26) },
  qaLabel:      { fontSize: fs(9.5), fontWeight: '600', color: Colors.text, textAlign: 'center', lineHeight: scale(14) },
  overdueCard:  { borderWidth: 1.5, borderColor: '#FDDCDC' },
  overdueTitle: { fontSize: fs(13), fontWeight: '700', color: Colors.red, marginBottom: scale(10) },
  overdueRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(8), borderBottomWidth: 1, borderBottomColor: Colors.border },
  overdueAvatar:{ width: scale(28), height: scale(28), borderRadius: scale(14), backgroundColor: Colors.g2, color: '#fff', textAlign: 'center', lineHeight: scale(28), fontSize: fs(11), fontWeight: '700', overflow: 'hidden' },
  overdueName:  { flex: 1, fontSize: fs(12), fontWeight: '600', color: Colors.text, marginLeft: scale(8) },
  overdueAmt:   { fontSize: fs(13), fontWeight: '700', color: Colors.red },
  txRow:        { flexDirection: 'row', alignItems: 'center', gap: scale(10), paddingVertical: scale(10) },
  txBorder:     { borderBottomWidth: 1, borderBottomColor: Colors.border },
  txIcon:       { width: scale(36), height: scale(36), borderRadius: scale(10), alignItems: 'center', justifyContent: 'center' },
  txInfo:       { flex: 1, minWidth: 0 },
  txDesc:       { fontSize: fs(12), fontWeight: '500', color: Colors.text },
  txTime:       { fontSize: fs(11), color: Colors.light },
  txAmt:        { fontSize: fs(13), fontWeight: '700' },
});

export default DashboardScreen;
