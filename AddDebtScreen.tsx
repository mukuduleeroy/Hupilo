// ── AddDebtScreen.tsx ──────────────────────────────────────────────
import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, KeyboardAvoidingView, Platform, StyleSheet, Modal } from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt } from './formatters';

// ── Shared primitives ─────────────────────────────────────────────
const FL: React.FC<{ t: string }> = ({ t }) => (
  <Text style={{ fontSize: fs(12), color: Colors.mid, fontWeight: '500', marginBottom: scale(5) }}>{t}</Text>
);

const TIn: React.FC<{ label?: string; ph?: string; value: string; onChange: (v: string) => void; keyboardType?: any; multiline?: boolean }> = ({ label, ph, value, onChange, keyboardType = 'default', multiline }) => (
  <View style={{ marginBottom: scale(13) }}>
    {label && <FL t={label} />}
    <TextInput
      value={value} onChangeText={onChange} placeholder={ph} placeholderTextColor={Colors.light}
      keyboardType={keyboardType} multiline={multiline}
      style={[inS.input, multiline && { height: scale(72), textAlignVertical: 'top' }]}
    />
  </View>
);

const AmtBox: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <View style={inS.amtBox}>
    <Text style={inS.currency}>$</Text>
    <TextInput value={value} onChangeText={onChange} placeholder="0.00" placeholderTextColor={Colors.light}
      keyboardType="numeric" style={inS.amtInput} />
  </View>
);

// Picker (sheet-based)
const Picker: React.FC<{ label?: string; value: string; onChange: (v: string) => void; options: string[] }> = ({ label, value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const display = value || options[0] || '';
  return (
    <View style={{ marginBottom: scale(13) }}>
      {label && <FL t={label} />}
      <TouchableOpacity onPress={() => setOpen(true)} style={inS.pickerBtn} activeOpacity={0.8}>
        <Text style={inS.pickerText}>{display}</Text>
        <Text style={{ color: Colors.light }}>▼</Text>
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={inS.overlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={inS.sheet}>
            <View style={inS.sheetHandle} />
            {options.map(opt => (
              <TouchableOpacity key={opt} onPress={() => { onChange(opt); setOpen(false); }} style={inS.opt}>
                <Text style={[inS.optText, opt === display && { color: Colors.g1, fontWeight: '700' }]}>{opt}</Text>
                {opt === display && <Text style={{ color: Colors.g1 }}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const inS = StyleSheet.create({
  input:      { borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), fontSize: fs(14), color: Colors.text, backgroundColor: '#fff' },
  amtBox:     { flexDirection: 'row', alignItems: 'center', gap: scale(8), marginBottom: scale(13), padding: scale(10), paddingHorizontal: scale(14), borderRadius: scale(12), borderWidth: 1.5, borderColor: Colors.border, backgroundColor: '#fff' },
  currency:   { fontSize: fs(22), fontWeight: '700', color: Colors.mid },
  amtInput:   { flex: 1, fontSize: fs(26), fontWeight: '800', color: Colors.text },
  pickerBtn:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border, borderRadius: scale(12), paddingVertical: scale(10), paddingHorizontal: scale(14), backgroundColor: '#fff' },
  pickerText: { fontSize: fs(14), color: Colors.text, flex: 1 },
  overlay:    { flex: 1, backgroundColor: 'rgba(0,0,0,0.44)', justifyContent: 'flex-end' },
  sheet:      { backgroundColor: '#fff', borderTopLeftRadius: scale(20), borderTopRightRadius: scale(20), paddingBottom: scale(32), maxHeight: '70%' },
  sheetHandle:{ width: scale(36), height: scale(4), backgroundColor: Colors.border, borderRadius: 2, alignSelf: 'center', marginTop: scale(10), marginBottom: scale(8) },
  opt:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: scale(14), paddingHorizontal: scale(20), borderBottomWidth: 1, borderBottomColor: Colors.border },
  optText:    { fontSize: fs(15), color: Colors.text },
  err:        { color: Colors.red, fontSize: fs(11), fontWeight: '500', marginTop: scale(-8), marginBottom: scale(8), paddingLeft: scale(2) },
  card:       { backgroundColor: '#fff', borderRadius: scale(16), padding: scale(16), shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  hdr:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingVertical: scale(12), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:    { width: scale(36), height: scale(36), borderRadius: scale(18), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  backTxt:    { fontSize: fs(26), color: Colors.text, lineHeight: scale(32) },
  hdrTitle:   { fontSize: fs(17), fontWeight: '700', color: Colors.text },
  hdrAction:  { fontSize: fs(14), fontWeight: '700', color: Colors.g1 },
  mainBtn:    { backgroundColor: Colors.g1, borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 8, elevation: 6 },
  mainBtnTxt: { color: '#fff', fontSize: fs(15), fontWeight: '700' },
  disabledBtn:{ opacity: 0.45 },
});

export const AddDebtScreen: React.FC = () => {
  const { data, goBack, addDebt, showToast, navTo } = useApp();
  const [cid, setCid]     = useState(String(data.customers[0]?.id ?? ''));
  const [amt, setAmt]     = useState('');
  const [amtErr, setAmtErr] = useState('');
  const [desc, setDesc]   = useState('');
  const [due, setDue]     = useState('');

  const validateAmt = (v: string) => {
    setAmt(v);
    const n = parseFloat(v);
    if (!v)           setAmtErr('Amount is required');
    else if (isNaN(n) || n <= 0) setAmtErr('Enter a valid amount > $0');
    else if (n > 999999) setAmtErr('Amount too large');
    else setAmtErr('');
  };

  const custName = (id: string) => data.customers.find(c => String(c.id) === id)?.name ?? '';
  const valid = !!(amt && parseFloat(amt) > 0 && cid && !amtErr);

  const save = () => {
    if (!valid) return;
    addDebt({ customerId: parseInt(cid), amount: parseFloat(amt), desc, due });
    showToast('Debt saved! 💰');
    navTo('debts');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={inS.hdr}>
        <TouchableOpacity onPress={goBack} style={inS.backBtn}><Text style={inS.backTxt}>‹</Text></TouchableOpacity>
        <Text style={inS.hdrTitle}>Add Debt</Text>
        <TouchableOpacity onPress={save}><Text style={[inS.hdrAction, !valid && { color: Colors.light }]}>Save</Text></TouchableOpacity>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <View style={[inS.card, { marginBottom: scale(12) }]}>
            <Picker label="Customer" value={custName(cid)} onChange={v => setCid(String(data.customers.find(c => c.name === v)?.id ?? ''))} options={data.customers.map(c => c.name)} />
            <FL t="Amount (USD)" />
            <AmtBox value={amt} onChange={validateAmt} />
            {!!amtErr && <Text style={inS.err}>{amtErr}</Text>}
            <TIn label="Description (Optional)" ph="e.g. 2kg Maize meal, 1L Oil" value={desc} onChange={setDesc} />
            <TIn label="Due Date (Optional)" ph="e.g. 31 May 2024" value={due} onChange={setDue} />
          </View>
          <TouchableOpacity onPress={save} style={[inS.mainBtn, !valid && inS.disabledBtn]} disabled={!valid}>
            <Text style={inS.mainBtnTxt}>Save Debt</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export const AddPaymentScreen: React.FC = () => {
  const { data, goBack, addPayment, showToast, navTo } = useApp();
  const [cid, setCid]   = useState(String(data.customers[0]?.id ?? ''));
  const [amt, setAmt]   = useState('');
  const [meth, setMeth] = useState('Cash');
  const [notes, setNotes] = useState('');

  const custOwed = data.debts.filter(d => d.customerId === parseInt(cid) && d.status !== 'settled').reduce((s, d) => s + d.amount, 0);
  const custName = (id: string) => data.customers.find(c => String(c.id) === id)?.name ?? '';
  const valid = !!(amt && parseFloat(amt) > 0);

  const save = () => {
    if (!valid) return;
    addPayment({ customerId: parseInt(cid), amount: parseFloat(amt), method: meth, notes });
    showToast('Payment recorded! ✅');
    navTo('home');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={inS.hdr}>
        <TouchableOpacity onPress={goBack} style={inS.backBtn}><Text style={inS.backTxt}>‹</Text></TouchableOpacity>
        <Text style={inS.hdrTitle}>Add Payment</Text>
        <TouchableOpacity onPress={save}><Text style={[inS.hdrAction, !valid && { color: Colors.light }]}>Save</Text></TouchableOpacity>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          <View style={[inS.card, { marginBottom: scale(12) }]}>
            <Picker label="Customer" value={custName(cid)} onChange={v => setCid(String(data.customers.find(c => c.name === v)?.id ?? ''))} options={data.customers.map(c => c.name)} />
            {custOwed > 0 && (
              <View style={{ backgroundColor: Colors.redBg, borderRadius: scale(10), padding: scale(10), marginBottom: scale(12), flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: Colors.red, fontSize: fs(12) }}>Outstanding balance</Text>
                <Text style={{ color: Colors.red, fontWeight: '700', fontSize: fs(13) }}>{fmt(custOwed)}</Text>
              </View>
            )}
            <FL t="Amount (USD)" />
            <AmtBox value={amt} onChange={setAmt} />
            <Picker label="Payment Method" value={meth} onChange={setMeth} options={['Cash', 'EcoCash', 'OneMoney', 'Bank Transfer', 'Other']} />
            <TIn label="Notes (Optional)" ph="Add a note…" value={notes} onChange={setNotes} multiline />
          </View>
          <TouchableOpacity onPress={save} style={[inS.mainBtn, !valid && inS.disabledBtn]} disabled={!valid}>
            <Text style={inS.mainBtnTxt}>Save Payment</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export const PartialPaymentScreen: React.FC = () => {
  const { ctx, goBack, partialPayDebt, showToast, navTo } = useApp();
  const { debt, cust } = ctx;
  const [amt, setAmt]   = useState('');
  const [meth, setMeth] = useState('Cash');
  const [notes, setNotes] = useState('');

  if (!debt) return null;

  const val      = parseFloat(amt) || 0;
  const valid    = val > 0;
  const overPay  = val > debt.amount;
  const remaining = Math.max(0, debt.amount - val);
  const QUICK    = [0.25, 0.5, 0.75, 1].map(f => ({ label: `${f * 100}%`, val: parseFloat((debt.amount * f).toFixed(2)) }));

  const save = () => {
    if (!valid || overPay) return;
    partialPayDebt(debt.id, val, meth, notes);
    showToast(val >= debt.amount ? 'Debt fully settled! 🎉' : 'Payment recorded! ✅');
    navTo('debts');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={inS.hdr}>
        <TouchableOpacity onPress={goBack} style={inS.backBtn}><Text style={inS.backTxt}>‹</Text></TouchableOpacity>
        <Text style={inS.hdrTitle}>Record Payment</Text>
        <TouchableOpacity onPress={save}><Text style={[inS.hdrAction, (!valid || overPay) && { color: Colors.light }]}>Save</Text></TouchableOpacity>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: scale(16), paddingBottom: scale(100) }}>
          {/* Debt summary */}
          <View style={[inS.card, { marginBottom: scale(12) }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(12), marginBottom: scale(12) }}>
              <View style={{ width: scale(46), height: scale(46), borderRadius: scale(23), backgroundColor: cust?.color ?? Colors.mid, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: fs(16) }}>{cust?.initials ?? '??'}</Text>
              </View>
              <View><Text style={{ fontSize: fs(15), fontWeight: '700', color: Colors.text }}>{cust?.name}</Text><Text style={{ fontSize: fs(12), color: Colors.light }} numberOfLines={1}>{debt.desc}</Text></View>
            </View>
            <View style={{ flexDirection: 'row', gap: scale(10) }}>
              <View style={{ flex: 1, backgroundColor: Colors.redBg, borderRadius: scale(10), padding: scale(10) }}>
                <Text style={{ color: Colors.red, fontSize: fs(10) }}>Total Owed</Text>
                <Text style={{ color: Colors.red, fontSize: fs(18), fontWeight: '800', marginTop: scale(2) }}>{fmt(debt.amount)}</Text>
              </View>
              <View style={{ flex: 1, backgroundColor: '#E8F5E9', borderRadius: scale(10), padding: scale(10) }}>
                <Text style={{ color: Colors.g1, fontSize: fs(10) }}>Due Date</Text>
                <Text style={{ color: Colors.g1, fontSize: fs(14), fontWeight: '700', marginTop: scale(2) }}>{debt.due || '—'}</Text>
              </View>
            </View>
          </View>

          {/* Amount entry */}
          <View style={[inS.card, { marginBottom: scale(12) }]}>
            <Text style={{ fontSize: fs(13), fontWeight: '700', color: Colors.text, marginBottom: scale(12) }}>Payment Amount</Text>
            <AmtBox value={amt} onChange={setAmt} />
            {overPay && <Text style={[inS.err, { marginTop: scale(-8) }]}>⚠ Exceeds outstanding balance of {fmt(debt.amount)}</Text>}

            {/* Quick amounts */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: scale(14) }}>
              <View style={{ flexDirection: 'row', gap: scale(8) }}>
                {QUICK.map(q => (
                  <TouchableOpacity key={q.label} onPress={() => setAmt(String(q.val))}
                    style={{ paddingVertical: scale(6), paddingHorizontal: scale(14), borderRadius: scale(20), backgroundColor: Math.abs(val - q.val) < 0.01 ? Colors.g1 : '#EEF5F1', borderWidth: 1, borderColor: Colors.g4 }}>
                    <Text style={{ color: Math.abs(val - q.val) < 0.01 ? '#fff' : Colors.g1, fontSize: fs(12), fontWeight: '600' }}>{q.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Picker label="Payment Method" value={meth} onChange={setMeth} options={['Cash', 'EcoCash', 'OneMoney', 'Bank Transfer', 'Other']} />
            <TIn label="Notes (Optional)" ph="Add a note…" value={notes} onChange={setNotes} multiline />
          </View>

          {valid && !overPay && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#E8F5E9', borderRadius: scale(12), padding: scale(12), marginBottom: scale(12) }}>
              <Text style={{ fontSize: fs(12), color: Colors.g2 }}>Remaining after payment</Text>
              <Text style={{ fontSize: fs(14), fontWeight: '700', color: Colors.g1 }}>{fmt(remaining)}</Text>
            </View>
          )}

          <TouchableOpacity onPress={save} style={[inS.mainBtn, (!valid || overPay) && inS.disabledBtn]} disabled={!valid || overPay}>
            <Text style={inS.mainBtnTxt}>Confirm Payment</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddDebtScreen;
