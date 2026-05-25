import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StatusBar, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt } from './formatters';
import { Customer, Debt } from './useAppData';

const FILTERS = ['All', 'Owed to Me', 'Overdue', 'Settled'] as const;

const DebtsScreen: React.FC = () => {
  const { data, go } = useApp();
  const [filter, setFilter] = useState<typeof FILTERS[number]>('All');
  const [search, setSearch] = useState('');

  const filtered = data.debts.filter(d => {
    const c = data.customers.find(x => x.id === d.customerId);
    const ms = (c?.name ?? '').toLowerCase().includes(search.toLowerCase()) || d.desc.toLowerCase().includes(search.toLowerCase());
    const mf =
      filter === 'All' ||
      (filter === 'Owed to Me' && d.status === 'owed') ||
      (filter === 'Overdue'    && d.status === 'overdue') ||
      (filter === 'Settled'    && d.status === 'settled');
    return ms && mf;
  });

  const total = filtered.reduce((s, d) => s + d.amount, 0);

  const renderItem = ({ item: d }: { item: Debt }) => {
    const c = data.customers.find(x => x.id === d.customerId);
    const ov = d.status === 'overdue';
    const st = d.status === 'settled';
    const statusColor = st ? '#aaa' : ov ? Colors.red : d.days <= 3 ? Colors.orange : Colors.light;
    const statusText  = st ? 'Settled' : ov ? `Overdue by ${Math.abs(d.days)} days` : `Due in ${d.days} days`;

    return (
      <TouchableOpacity onPress={() => go('debtDetail', { debt: d, cust: c })} style={s.item} activeOpacity={0.75}>
        <View style={[s.avatar, { backgroundColor: c?.color ?? Colors.mid }]}>
          <Text style={s.avatarText}>{c?.initials ?? '??'}</Text>
        </View>
        <View style={s.flex1}>
          <Text style={s.itemTitle}>{c?.name}</Text>
          <Text style={s.itemSub} numberOfLines={1}>{d.desc}</Text>
          <Text style={[s.status, { color: statusColor }]}>{statusText}</Text>
        </View>
        <View style={s.trailing}>
          <Text style={[s.amount, { color: st ? '#aaa' : Colors.text }]}>{fmt(d.amount)}</Text>
          <View style={[s.badge, { backgroundColor: st ? '#f0f0f0' : ov ? Colors.redBg : '#FFF3E0' }]}>
            <Text style={[s.badgeText, { color: st ? '#aaa' : ov ? Colors.red : Colors.orange }]}>
              {st ? 'Settled' : ov ? 'Overdue' : 'Pending'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={s.header}>
        <View style={s.rowBetween}>
          <Text style={s.title}>Debts</Text>
          <Text style={s.totalLabel}>{fmt(total)} total</Text>
        </View>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search…"
          placeholderTextColor={Colors.light} style={s.search} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(7) }}>
            {FILTERS.map(f => (
              <TouchableOpacity key={f} onPress={() => setFilter(f)}
                style={[s.chip, filter === f && s.chipActive]}>
                <Text style={[s.chipText, filter === f && s.chipTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={d => String(d.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: scale(100) }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyEmoji}>💰</Text>
            <Text style={s.emptyTitle}>No debts found</Text>
            <Text style={s.emptySub}>Tap + to add a new debt</Text>
          </View>
        }
      />

      <TouchableOpacity onPress={() => go('addDebt')} style={s.fab}>
        <Text style={s.fabIcon}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root:         { flex: 1, backgroundColor: Colors.bg },
  header:       { backgroundColor: '#fff', padding: scale(16), paddingBottom: scale(12), borderBottomWidth: 1, borderBottomColor: Colors.border },
  rowBetween:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(10) },
  title:        { fontSize: fs(20), fontWeight: '800', color: Colors.text },
  totalLabel:   { fontSize: fs(12), color: Colors.light, fontWeight: '500' },
  search:       { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(9), paddingHorizontal: scale(14), fontSize: fs(13), color: Colors.text, backgroundColor: '#fff' },
  chip:         { paddingVertical: scale(5), paddingHorizontal: scale(13), borderRadius: scale(20), backgroundColor: '#E8EEE9' },
  chipActive:   { backgroundColor: Colors.g1 },
  chipText:     { fontSize: fs(12), fontWeight: '500', color: Colors.mid },
  chipTextActive:{ color: '#fff', fontWeight: '600' },
  item:         { flexDirection: 'row', alignItems: 'center', gap: scale(12), padding: scale(14), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  avatar:       { width: scale(44), height: scale(44), borderRadius: scale(22), alignItems: 'center', justifyContent: 'center' },
  avatarText:   { color: '#fff', fontWeight: '700', fontSize: fs(15) },
  flex1:        { flex: 1, minWidth: 0 },
  itemTitle:    { fontSize: fs(14), fontWeight: '600', color: Colors.text },
  itemSub:      { fontSize: fs(12), color: Colors.light, marginTop: scale(1) },
  status:       { fontSize: fs(11), fontWeight: '600', marginTop: scale(2) },
  trailing:     { alignItems: 'flex-end', gap: scale(4) },
  amount:       { fontSize: fs(15), fontWeight: '700' },
  badge:        { borderRadius: scale(20), paddingVertical: scale(2), paddingHorizontal: scale(8) },
  badgeText:    { fontSize: fs(10), fontWeight: '700' },
  empty:        { alignItems: 'center', paddingVertical: scale(60) },
  emptyEmoji:   { fontSize: scale(48), marginBottom: scale(12) },
  emptyTitle:   { fontSize: fs(16), fontWeight: '700', color: Colors.text },
  emptySub:     { fontSize: fs(13), color: Colors.light, marginTop: scale(4) },
  fab:          { position: 'absolute', bottom: scale(88), right: scale(18), width: scale(54), height: scale(54), borderRadius: scale(27), backgroundColor: Colors.g1, alignItems: 'center', justifyContent: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10 },
  fabIcon:      { color: '#fff', fontSize: fs(28), fontWeight: '300' },
});

export default DebtsScreen;
