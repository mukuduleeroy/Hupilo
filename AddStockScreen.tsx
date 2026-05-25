import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StatusBar, SafeAreaView, KeyboardAvoidingView, Platform,
  Modal, StyleSheet,
} from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';

// Reusable field components
const FL: React.FC<{ t: string }> = ({ t }) => (
  <Text style={{ fontSize: fs(12), color: Colors.mid, fontWeight: '500', marginBottom: scale(5) }}>{t}</Text>
);

const Field: React.FC<{ label: string; placeholder: string; value: string; onChange: (v: string) => void; keyboardType?: any; error?: string }> = ({ label, placeholder, value, onChange, keyboardType = 'default', error }) => (
  <View style={{ marginBottom: scale(13) }}>
    <FL t={label} />
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={Colors.light}
      keyboardType={keyboardType}
      style={[a.input, !!error && { borderColor: Colors.red }]} />
    {!!error && <Text style={a.err}>{error}</Text>}
  </View>
);

const PickerField: React.FC<{ label?: string; value: string; onChange: (v: string) => void; options: string[] }> = ({ label, value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginBottom: scale(13) }}>
      {label && <FL t={label} />}
      <TouchableOpacity onPress={() => setOpen(true)} style={a.pickerBtn} activeOpacity={0.8}>
        <Text style={a.pickerTxt}>{value || options[0]}</Text>
        <Text style={{ color: Colors.light }}>▼</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={a.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={a.sheet}>
            <View style={a.handle} />
            {options.map(opt => (
              <TouchableOpacity key={opt} onPress={() => { onChange(opt); setOpen(false); }} style={a.opt}>
                <Text style={[a.optTxt, opt === value && { color: Colors.g1, fontWeight: '700' }]}>{opt}</Text>
                {opt === value && <Text style={{ color: Colors.g1 }}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const AddStockScreen: React.FC = () => {
  const { ctx, go, goBack, addStock, updateStock, showToast, navTo } = useApp();
  const existing = ctx.item; // if set, we're in edit mode

  const [name, setName]       = useState(existing?.name ?? '');
  const [cat, setCat]         = useState(existing?.cat ?? 'Grains');
  const [qty, setQty]         = useState(existing?.qty?.toString() ?? '');
  const [unit, setUnit]       = useState(existing?.unit ?? 'Bags');
  const [buy, setBuy]         = useState(existing?.buy?.toString() ?? '');
  const [sell, setSell]       = useState(existing?.sell?.toString() ?? '');
  const [reorder, setReorder] = useState(existing?.reorder?.toString() ?? '');
  const [qtyErr, setQtyErr]   = useState('');

  const validateQty = (v: string) => {
    setQty(v);
    const n = parseFloat(v);
    if (!v) setQtyErr('Quantity is required');
    else if (isNaN(n) || n < 0) setQtyErr('Enter a valid quantity (0 or more)');
    else setQtyErr('');
  };

  const margin = sell && buy && parseFloat(buy) > 0
    ? (((parseFloat(sell) - parseFloat(buy)) / parseFloat(buy)) * 100).toFixed(1)
    : null;

  const valid = !!(name.trim() && qty && parseFloat(qty) >= 0 && !qtyErr);

  const save = () => {
    if (!valid) return;
    const payload = {
      name: name.trim(), cat,
      qty: parseFloat(qty), unit,
      buy: parseFloat(buy) || 0,
      sell: parseFloat(sell) || 0,
      reorder: parseFloat(reorder) || 0,
    };
    if (existing) {
      updateStock(existing.id, payload);
      showToast('Stock item updated!');
      go('stockDetail', { item: { ...existing, ...payload } });
    } else {
      addStock(payload);
      showToast('Stock item added! 📦');
      navTo('stock');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={a.hdr}>
        <TouchableOpacity onPress={goBack} style={a.backBtn}><Text style={a.backIcon}>‹</Text></TouchableOpacity>
        <Text style={a.hdrTitle}>{existing ? 'Edit Stock Item' : 'Add Stock Item'}</Text>
        <TouchableOpacity onPress={save}><Text style={[a.hdrAction, !valid && { color: Colors.light }]}>Save</Text></TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <View style={[a.card, { marginBottom: scale(12) }]}>
            <Field label="Item Name *" placeholder="e.g. Maize Meal 10kg" value={name} onChange={setName} />
            <PickerField label="Category" value={cat} onChange={setCat} options={['Grains', 'Groceries', 'Drinks', 'Other']} />

            <View style={{ flexDirection: 'row', gap: scale(10) }}>
              <View style={{ flex: 1 }}>
                <Field label="Quantity *" placeholder="0" value={qty} onChange={validateQty} keyboardType="numeric" error={qtyErr} />
              </View>
              <View style={{ flex: 1 }}>
                <PickerField label="Unit" value={unit} onChange={setUnit} options={['Bags', 'Packs', 'Bottles', 'Kg', 'Litres', 'Units', 'Crates', 'Boxes']} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: scale(10) }}>
              <View style={{ flex: 1 }}>
                <Field label="Buy Price ($)" placeholder="0.00" value={buy} onChange={setBuy} keyboardType="numeric" />
              </View>
              <View style={{ flex: 1 }}>
                <Field label="Sell Price ($)" placeholder="0.00" value={sell} onChange={setSell} keyboardType="numeric" />
              </View>
            </View>

            {/* Margin indicator */}
            {margin !== null && (
              <View style={[a.marginBox, { backgroundColor: parseFloat(margin) > 0 ? '#E8F5E9' : Colors.redBg }]}>
                <Text style={{ color: parseFloat(margin) > 0 ? Colors.g1 : Colors.red, fontSize: fs(12) }}>Profit margin</Text>
                <Text style={{ color: parseFloat(margin) > 0 ? Colors.g1 : Colors.red, fontWeight: '700', fontSize: fs(13) }}>{margin}%</Text>
              </View>
            )}

            <Field label="Reorder Level" placeholder="2" value={reorder} onChange={setReorder} keyboardType="numeric" />
          </View>

          <TouchableOpacity onPress={save} style={[a.mainBtn, !valid && { opacity: 0.45 }]} disabled={!valid}>
            <Text style={a.mainBtnTxt}>{existing ? 'Update Item' : 'Add to Stock'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const a = StyleSheet.create({
  hdr:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingVertical: scale(12), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:    { width: scale(36), height: scale(36), borderRadius: scale(18), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  backIcon:   { fontSize: fs(26), color: Colors.text, lineHeight: scale(32) },
  hdrTitle:   { fontSize: fs(17), fontWeight: '700', color: Colors.text },
  hdrAction:  { fontSize: fs(14), fontWeight: '700', color: Colors.g1 },
  card:       { backgroundColor: '#fff', borderRadius: scale(16), padding: scale(16), shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  input:      { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), fontSize: fs(14), color: Colors.text, backgroundColor: '#fff' },
  err:        { color: Colors.red, fontSize: fs(11), fontWeight: '500', marginTop: scale(-8), marginBottom: scale(8) },
  pickerBtn:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), backgroundColor: '#fff' },
  pickerTxt:  { fontSize: fs(14), color: Colors.text, flex: 1 },
  overlay:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.44)', justifyContent: 'flex-end' },
  sheet:      { backgroundColor: '#fff', borderTopLeftRadius: scale(20), borderTopRightRadius: scale(20), paddingBottom: scale(32), maxHeight: '70%' },
  handle:     { width: scale(36), height: scale(4), backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginTop: scale(10), marginBottom: scale(8) },
  opt:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(14), paddingHorizontal: scale(20), borderBottomWidth: 1, borderBottomColor: Colors.border },
  optTxt:     { fontSize: fs(15), color: Colors.text },
  marginBox:  { flexDirection: 'row', justifyContent: 'space-between', borderRadius: scale(10), padding: scale(10), marginBottom: scale(12) },
  mainBtn:    { backgroundColor: Colors.g1, borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 8, elevation: 6 },
  mainBtnTxt: { color: '#fff', fontSize: fs(15), fontWeight: '700' },
});

export default AddStockScreen;
