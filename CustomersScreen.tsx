import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StatusBar, SafeAreaView, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt, creditInfo } from './formatters';
import { Customer } from './useAppData';

const SORTS = ['Name', 'Owed', 'Credit'] as const;

const CustomersScreen: React.FC = () => {
  const { data, go } = useApp();
  const [search, setSearch] = useState('');
  const [sort, setSort]     = useState<typeof SORTS[number]>('Name');

  const owedBy = (cid: number) =>
    data.debts.filter(d => d.customerId === cid && d.status !== 'settled').reduce((s, d) => s + d.amount, 0);

  const base = data.customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)
  );

  const sorted = [...base].sort((a, b) => {
    if (sort === 'Name')   return a.name.localeCompare(b.name);
    if (sort === 'Owed')   return owedBy(b.id) - owedBy(a.id);
    if (sort === 'Credit') return b.creditScore - a.creditScore;
    return 0;
  });

  const renderItem = ({ item: c }: { item: Customer }) => {
    const owed = owedBy(c.id);
    const [label, color, bg] = creditInfo(c.creditScore);
    return (
      <TouchableOpacity onPress={() => go('customerDetail', { customer: c })} style={s.item} activeOpacity={0.75}>
        <View style={[s.avatar, { backgroundColor: c.color }]}>
          <Text style={s.avatarTxt}>{c.initials}</Text>
        </View>
        <View style={s.flex1}>
          <Text style={s.name}>{c.name}</Text>
          <Text style={s.phone}>{c.phone || 'No phone'}</Text>
        </View>
        <View style={s.trailing}>
          {owed > 0
            ? <Text style={s.owed}>{fmt(owed)}</Text>
            : <Text style={s.clear}>Clear ✓</Text>
          }
          <View style={[s.badge, { backgroundColor: bg }]}>
            <Text style={[s.badgeTxt, { color }]}>{label} {c.creditScore}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={s.header}>
        <View style={s.topRow}>
          <Text style={s.title}>Customers</Text>
          <Text style={s.count}>{data.customers.length} total</Text>
        </View>
        <TextInput value={search} onChangeText={setSearch}
          placeholder="Search by name or phone…" placeholderTextColor={Colors.light}
          style={s.search} />
        <View style={s.sortRow}>
          {SORTS.map(sv => (
            <TouchableOpacity key={sv} onPress={() => setSort(sv)}
              style={[s.sortBtn, sort === sv && s.sortBtnActive]}>
              <Text style={[s.sortTxt, sort === sv && s.sortTxtActive]}>
                {sv === 'Name' ? '🔤 Name' : sv === 'Owed' ? '💰 Owed' : '⭐ Credit'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={c => String(c.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: scale(100) }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: scale(48) }}>👥</Text>
            <Text style={s.emptyTxt}>No customers found</Text>
            <Text style={s.emptySub}>Tap + to add your first customer</Text>
          </View>
        }
      />

      <TouchableOpacity onPress={() => go('addCustomer')} style={s.fab}>
        <Text style={s.fabIcon}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: Colors.bg },
  header:      { backgroundColor: '#fff', padding: scale(16), paddingBottom: scale(12), borderBottomWidth: 1, borderBottomColor: Colors.border },
  topRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(10) },
  title:       { fontSize: fs(20), fontWeight: '800', color: Colors.text },
  count:       { fontSize: fs(12), color: Colors.light, fontWeight: '500' },
  search:      { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(9), paddingHorizontal: scale(14), fontSize: fs(13), color: Colors.text, backgroundColor: '#fff', marginBottom: scale(10) },
  sortRow:     { flexDirection: 'row', gap: scale(6) },
  sortBtn:     { paddingVertical: scale(5), paddingHorizontal: scale(12), borderRadius: scale(16), backgroundColor: '#EEF5F1' },
  sortBtnActive: { backgroundColor: Colors.g1 },
  sortTxt:     { fontSize: fs(11), fontWeight: '500', color: Colors.mid },
  sortTxtActive: { color: '#fff', fontWeight: '700' },
  item:        { flexDirection: 'row', alignItems: 'center', gap: scale(12), padding: scale(14), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  avatar:      { width: scale(46), height: scale(46), borderRadius: scale(23), alignItems: 'center', justifyContent: 'center' },
  avatarTxt:   { color: '#fff', fontWeight: '700', fontSize: fs(16) },
  flex1:       { flex: 1, minWidth: 0 },
  name:        { fontSize: fs(14), fontWeight: '600', color: Colors.text },
  phone:       { fontSize: fs(12), color: Colors.light, marginTop: scale(2) },
  trailing:    { alignItems: 'flex-end', gap: scale(4) },
  owed:        { fontSize: fs(14), fontWeight: '700', color: Colors.red },
  clear:       { fontSize: fs(13), fontWeight: '600', color: Colors.g1 },
  badge:       { borderRadius: scale(20), paddingVertical: scale(2), paddingHorizontal: scale(8) },
  badgeTxt:    { fontSize: fs(10), fontWeight: '700' },
  empty:       { alignItems: 'center', paddingVertical: scale(60), gap: scale(8) },
  emptyTxt:    { fontSize: fs(16), fontWeight: '700', color: Colors.text },
  emptySub:    { fontSize: fs(13), color: Colors.light },
  fab:         { position: 'absolute', bottom: scale(88), right: scale(18), width: scale(54), height: scale(54), borderRadius: scale(27), backgroundColor: Colors.g1, alignItems: 'center', justifyContent: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10 },
  fabIcon:     { color: '#fff', fontSize: fs(28), fontWeight: '300' },
});

export default CustomersScreen;
