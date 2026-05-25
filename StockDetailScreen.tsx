import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StatusBar, SafeAreaView,
  Modal, TextInput, StyleSheet,
} from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt } from './formatters';

const EMOJIS: Record<string, string> = { Grains: '🌾', Groceries: '🛒', Drinks: '🧃', Other: '📦' };

const StockDetailScreen: React.FC = () => {
  const { ctx, go, goBack, adjustStock, deleteStock, showToast, navTo } = useApp();
  const item = ctx.item;
  const [conf, setConf]       = useState(false);
  const [adjOpen, setAdjOpen] = useState(false);
  const [adjType, setAdjType] = useState<'in' | 'out'>('in');
  const [adjQty, setAdjQty]   = useState('');
  const [adjNote, setAdjNote] = useState('');

  if (!item) return null;

  const margin = item.buy > 0 ? (((item.sell - item.buy) / item.buy) * 100).toFixed(1) : '—';

  const handleAdjust = () => {
    const q = parseFloat(adjQty);
    if (!q || q <= 0) return;
    if (adjType === 'out' && q > item.qty) {
      showToast('Cannot remove more than current stock');
      return;
    }
    adjustStock(item.id, adjType, q, adjNote);
    showToast(adjType === 'in' ? `Added ${q} ${item.unit}` : `Removed ${q} ${item.unit}`);
    setAdjOpen(false);
    setAdjQty('');
    setAdjNote('');
    // Refresh ctx item qty
    go('stockDetail', { item: { ...item, qty: adjType === 'in' ? item.qty + q : Math.max(0, item.qty - q) } });
  };

  const handleDelete = () => {
    deleteStock(item.id);
    showToast('Item removed');
    navTo('stock');
  };

  const INFO_ROWS = [
    ['Quantity',      `${item.qty} ${item.unit}`],
    ['Category',      item.cat],
    ['Buy Price',     fmt(item.buy)],
    ['Sell Price',    fmt(item.sell)],
    ['Stock Value',   fmt(item.qty * item.sell)],
    ['Profit Margin', `${margin}%`],
    ['Reorder At',    `${item.reorder} ${item.unit}`],
    ['Est. Profit',   fmt((item.sell - item.buy) * item.qty)],
  ] as const;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={s.hdr}>
        <TouchableOpacity onPress={goBack} style={s.backBtn}><Text style={s.backIcon}>‹</Text></TouchableOpacity>
        <Text style={s.hdrTitle}>Stock Item</Text>
        <TouchableOpacity onPress={() => setConf(true)}><Text style={{ fontSize: fs(20), color: Colors.red }}>🗑</Text></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100), gap: scale(12) }}>
        {/* Item card */}
        <View style={s.card}>
          <View style={s.topRow}>
            <View style={s.emojiBox}><Text style={{ fontSize: fs(28) }}>{EMOJIS[item.cat] ?? '📦'}</Text></View>
            <View style={s.flex1}>
              <Text style={s.itemName}>{item.name}</Text>
              <View style={[s.badge, { backgroundColor: item.status === 'Low Stock' ? Colors.redBg : '#E8F5E9' }]}>
                <Text style={[s.badgeTxt, { color: item.status === 'Low Stock' ? Colors.red : Colors.g1 }]}>{item.status}</Text>
              </View>
            </View>
          </View>
          <View style={s.divider} />
          <View style={s.grid}>
            {INFO_ROWS.map(([l, v]) => (
              <View key={l} style={s.gridItem}>
                <Text style={s.gridLabel}>{l}</Text>
                <Text style={s.gridValue}>{v}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Low stock warning */}
        {item.qty <= item.reorder && (
          <View style={s.warningBox}>
            <Text style={s.warningTxt}>🔔  At or below reorder level ({item.reorder} {item.unit})</Text>
          </View>
        )}

        {/* Adjust buttons */}
        <View style={s.adjRow}>
          <TouchableOpacity onPress={() => { setAdjType('in');  setAdjOpen(true); }} style={[s.adjBtn, { backgroundColor: '#E8F5E9' }]}>
            <Text style={[s.adjBtnTxt, { color: Colors.g1 }]}>⬆  Stock In</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setAdjType('out'); setAdjOpen(true); }} style={[s.adjBtn, { backgroundColor: Colors.redBg }]}>
            <Text style={[s.adjBtnTxt, { color: Colors.red }]}>⬇  Stock Out</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => go('editStock', { item })} style={s.editBtn}>
          <Text style={s.editBtnTxt}>✏️  Edit Item</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Adjust sheet */}
      <Modal visible={adjOpen} transparent animationType="slide" onRequestClose={() => setAdjOpen(false)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setAdjOpen(false)}>
          <View style={s.sheet} onStartShouldSetResponder={() => true}>
            <View style={s.sheetHandle} />
            <Text style={s.sheetTitle}>{adjType === 'in' ? 'Stock In (Add)' : 'Stock Out (Remove)'}</Text>
            <View style={s.adjTypeSwitcher}>
              {(['in', 'out'] as const).map(t => (
                <TouchableOpacity key={t} onPress={() => setAdjType(t)}
                  style={[s.adjTypeBtn, adjType === t && { borderColor: t === 'in' ? Colors.g1 : Colors.red, backgroundColor: t === 'in' ? '#E8F5E9' : Colors.redBg }]}>
                  <Text style={{ color: adjType === t ? (t === 'in' ? Colors.g1 : Colors.red) : Colors.mid, fontWeight: '600', fontSize: fs(13) }}>
                    {t === 'in' ? '⬆ Stock In' : '⬇ Stock Out'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.sheetLabel}>Quantity ({item.unit})</Text>
            <TextInput value={adjQty} onChangeText={setAdjQty} keyboardType="numeric"
              placeholder="0" placeholderTextColor={Colors.light}
              style={[s.sheetInput, { textAlign: 'center', fontSize: fs(20), fontWeight: '700' }]} />
            <Text style={s.sheetLabel}>Note (Optional)</Text>
            <TextInput value={adjNote} onChangeText={setAdjNote}
              placeholder="e.g. Restock from supplier" placeholderTextColor={Colors.light}
              style={[s.sheetInput, { marginBottom: scale(16) }]} />
            <TouchableOpacity onPress={handleAdjust}
              style={[s.sheetBtn, { backgroundColor: adjType === 'in' ? Colors.g1 : Colors.red }, (!adjQty || parseFloat(adjQty) <= 0) && { opacity: 0.45 }]}
              disabled={!adjQty || parseFloat(adjQty) <= 0}>
              <Text style={s.sheetBtnTxt}>Confirm {adjType === 'in' ? 'Stock In' : 'Stock Out'}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Confirm delete */}
      {conf && (
        <Modal transparent animationType="fade" visible onRequestClose={() => setConf(false)}>
          <View style={s.confirmOverlay}>
            <View style={s.confirmBox}>
              <Text style={s.confirmTitle}>Remove Item?</Text>
              <Text style={s.confirmMsg}>Remove "{item.name}" from stock? This cannot be undone.</Text>
              <View style={s.confirmBtns}>
                <TouchableOpacity onPress={() => setConf(false)} style={s.cancelBtn}><Text style={s.cancelTxt}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity onPress={handleDelete} style={s.deleteBtn}><Text style={s.deleteTxt}>Remove</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root:          { flex: 1, backgroundColor: Colors.bg },
  hdr:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingVertical: scale(12), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:       { width: scale(36), height: scale(36), borderRadius: scale(18), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  backIcon:      { fontSize: fs(26), color: Colors.text, lineHeight: scale(32) },
  hdrTitle:      { fontSize: fs(17), fontWeight: '700', color: Colors.text },
  card:          { backgroundColor: '#fff', borderRadius: scale(16), padding: scale(16), shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  topRow:        { flexDirection: 'row', alignItems: 'center', gap: scale(14), marginBottom: scale(14) },
  emojiBox:      { width: scale(56), height: scale(56), borderRadius: scale(14), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  flex1:         { flex: 1 },
  itemName:      { fontSize: fs(17), fontWeight: '700', color: Colors.text, marginBottom: scale(4) },
  badge:         { borderRadius: scale(20), paddingVertical: scale(2), paddingHorizontal: scale(10), alignSelf: 'flex-start' },
  badgeTxt:      { fontSize: fs(10), fontWeight: '700' },
  divider:       { height: 1, backgroundColor: Colors.border, marginVertical: scale(12) },
  grid:          { flexDirection: 'row', flexWrap: 'wrap', gap: scale(14) },
  gridItem:      { width: '48%' },
  gridLabel:     { fontSize: fs(11), color: Colors.light, marginBottom: scale(3) },
  gridValue:     { fontSize: fs(14), fontWeight: '600', color: Colors.text },
  warningBox:    { backgroundColor: Colors.redBg, borderRadius: scale(14), padding: scale(12) },
  warningTxt:    { color: Colors.red, fontWeight: '600', fontSize: fs(13) },
  adjRow:        { flexDirection: 'row', gap: scale(10) },
  adjBtn:        { flex: 1, borderRadius: scale(13), padding: scale(14), alignItems: 'center' },
  adjBtnTxt:     { fontSize: fs(14), fontWeight: '700' },
  editBtn:       { backgroundColor: '#EEF5F1', borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center' },
  editBtnTxt:    { color: Colors.g1, fontSize: fs(14), fontWeight: '600' },
  overlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.44)', justifyContent: 'flex-end' },
  sheet:         { backgroundColor: '#fff', borderTopLeftRadius: scale(20), borderTopRightRadius: scale(20), padding: scale(20), paddingBottom: scale(40) },
  sheetHandle:   { width: scale(36), height: scale(4), backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginBottom: scale(16) },
  sheetTitle:    { fontSize: fs(16), fontWeight: '700', color: Colors.text, marginBottom: scale(16) },
  adjTypeSwitcher: { flexDirection: 'row', gap: scale(10), marginBottom: scale(16) },
  adjTypeBtn:    { flex: 1, padding: scale(10), borderRadius: scale(12), backgroundColor: '#f0f0f0', borderWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  sheetLabel:    { fontSize: fs(12), color: Colors.mid, fontWeight: '500', marginBottom: scale(6) },
  sheetInput:    { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), fontSize: fs(14), color: Colors.text, backgroundColor: '#fff', marginBottom: scale(12) },
  sheetBtn:      { borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center' },
  sheetBtnTxt:   { color: '#fff', fontSize: fs(15), fontWeight: '700' },
  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.46)', alignItems: 'center', justifyContent: 'center', padding: scale(28) },
  confirmBox:    { backgroundColor: '#fff', borderRadius: scale(20), padding: scale(24), width: '100%' },
  confirmTitle:  { fontSize: fs(16), fontWeight: '700', color: Colors.text, marginBottom: scale(8) },
  confirmMsg:    { fontSize: fs(13), color: Colors.mid, lineHeight: scale(20), marginBottom: scale(22) },
  confirmBtns:   { flexDirection: 'row', gap: scale(10) },
  cancelBtn:     { flex: 1, backgroundColor: '#EEF5F1', borderRadius: scale(12), paddingVertical: scale(12), alignItems: 'center' },
  cancelTxt:     { color: Colors.g1, fontWeight: '600', fontSize: fs(14) },
  deleteBtn:     { flex: 1, backgroundColor: Colors.red, borderRadius: scale(12), paddingVertical: scale(12), alignItems: 'center' },
  deleteTxt:     { color: '#fff', fontWeight: '700', fontSize: fs(14) },
});

export default StockDetailScreen;
