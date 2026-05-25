import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StatusBar, SafeAreaView, ScrollView, StyleSheet,
} from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt } from './formatters';
import { StockItem } from './useAppData';

const CATS = ['All', 'Grains', 'Groceries', 'Drinks', 'Other'] as const;
const EMOJIS: Record<string, string> = { Grains: '🌾', Groceries: '🛒', Drinks: '🧃', Other: '📦' };

const StockScreen: React.FC = () => {
  const { data, go } = useApp();
  const [cat, setCat]       = useState<typeof CATS[number]>('All');
  const [search, setSearch] = useState('');

  const filtered = data.stock.filter(i =>
    (cat === 'All' || i.cat === cat) &&
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalVal = data.stock.reduce((s, i) => s + i.qty * i.sell, 0);
  const lowCnt   = data.stock.filter(i => i.status === 'Low Stock').length;

  const renderItem = ({ item }: { item: StockItem }) => (
    <TouchableOpacity onPress={() => go('stockDetail', { item })} style={s.card} activeOpacity={0.78}>
      <View style={s.emoji}>
        <Text style={{ fontSize: fs(24) }}>{EMOJIS[item.cat] ?? '📦'}</Text>
      </View>
      <View style={s.flex1}>
        <Text style={s.name}>{item.name}</Text>
        <Text style={s.sub}>{item.qty} {item.unit} · Buy {fmt(item.buy)} · Sell {fmt(item.sell)}</Text>
      </View>
      <View style={s.trailing}>
        <Text style={s.value}>{fmt(item.qty * item.sell)}</Text>
        <View style={[s.badge, { backgroundColor: item.status === 'Low Stock' ? Colors.redBg : '#E8F5E9' }]}>
          <Text style={[s.badgeTxt, { color: item.status === 'Low Stock' ? Colors.red : Colors.g1 }]}>
            {item.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Stock</Text>
        <View style={s.statsRow}>
          {[['Items', String(data.stock.length), Colors.text], ['Low Stock', String(lowCnt), Colors.red], ['Value', fmt(totalVal), Colors.g1]].map(([l, v, c]) => (
            <View key={l} style={s.statBox}>
              <Text style={[s.statVal, { color: c as string }]}>{v}</Text>
              <Text style={s.statLabel}>{l}</Text>
            </View>
          ))}
        </View>
        <TextInput
          value={search} onChangeText={setSearch}
          placeholder="Search stock items…" placeholderTextColor={Colors.light}
          style={s.search}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(7) }}>
            {CATS.map(c => (
              <TouchableOpacity key={c} onPress={() => setCat(c)}
                style={[s.chip, cat === c && s.chipActive]}>
                <Text style={[s.chipTxt, cat === c && s.chipTxtActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Low stock banner */}
      {lowCnt > 0 && (
        <View style={s.lowBanner}>
          <Text style={s.lowBannerTxt}>🔔  {lowCnt} item{lowCnt > 1 ? 's' : ''} running low — reorder needed</Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={i => String(i.id)}
        renderItem={renderItem}
        contentContainerStyle={{ padding: scale(14), paddingBottom: scale(100) }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: scale(48) }}>📦</Text>
            <Text style={s.emptyTxt}>No stock items found</Text>
          </View>
        }
      />

      <TouchableOpacity onPress={() => go('addStock')} style={s.fab}>
        <Text style={s.fabIcon}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root:        { flex: 1, backgroundColor: Colors.bg },
  header:      { backgroundColor: '#fff', padding: scale(16), paddingBottom: scale(12), borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:       { fontSize: fs(20), fontWeight: '800', color: Colors.text, marginBottom: scale(10) },
  statsRow:    { flexDirection: 'row', gap: scale(8), marginBottom: scale(10) },
  statBox:     { flex: 1, backgroundColor: Colors.bg, borderRadius: scale(10), padding: scale(8), alignItems: 'center' },
  statVal:     { fontSize: fs(15), fontWeight: '800' },
  statLabel:   { fontSize: fs(10), color: Colors.light, marginTop: scale(2) },
  search:      { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(9), paddingHorizontal: scale(14), fontSize: fs(13), color: Colors.text, backgroundColor: '#fff' },
  chip:        { paddingVertical: scale(5), paddingHorizontal: scale(13), borderRadius: scale(20), backgroundColor: '#E8EEE9' },
  chipActive:  { backgroundColor: Colors.g1 },
  chipTxt:     { fontSize: fs(12), fontWeight: '500', color: Colors.mid },
  chipTxtActive: { color: '#fff', fontWeight: '600' },
  lowBanner:   { backgroundColor: Colors.redBg, paddingHorizontal: scale(16), paddingVertical: scale(10) },
  lowBannerTxt:{ fontSize: fs(12), fontWeight: '600', color: Colors.red },
  card:        { flexDirection: 'row', alignItems: 'center', gap: scale(12), backgroundColor: '#fff', borderRadius: scale(14), padding: scale(13), marginBottom: scale(8), shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  emoji:       { width: scale(46), height: scale(46), borderRadius: scale(12), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  flex1:       { flex: 1, minWidth: 0 },
  name:        { fontSize: fs(13), fontWeight: '600', color: Colors.text },
  sub:         { fontSize: fs(11), color: Colors.light, marginTop: scale(2) },
  trailing:    { alignItems: 'flex-end', gap: scale(4) },
  value:       { fontSize: fs(14), fontWeight: '700', color: Colors.text },
  badge:       { borderRadius: scale(20), paddingVertical: scale(2), paddingHorizontal: scale(8) },
  badgeTxt:    { fontSize: fs(10), fontWeight: '700' },
  empty:       { alignItems: 'center', paddingVertical: scale(60), gap: scale(12) },
  emptyTxt:    { fontSize: fs(14), color: Colors.light },
  fab:         { position: 'absolute', bottom: scale(88), right: scale(18), width: scale(54), height: scale(54), borderRadius: scale(27), backgroundColor: Colors.g1, alignItems: 'center', justifyContent: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 10 },
  fabIcon:     { color: '#fff', fontSize: fs(28), fontWeight: '300' },
});

export default StockScreen;
