import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, Modal, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { Colors, scale, fs } from './theme';
import { fmt } from './formatters';

const DebtDetailScreen: React.FC = () => {
  const { ctx, go, goBack, settleDebt, deleteDebt, showToast } = useApp();
  const { debt, cust } = ctx;
  const [conf, setConf] = useState<'settle' | 'del' | null>(null);

  if (!debt) return null;

  const handleSettle = () => {
    settleDebt(debt.id);
    showToast('Marked as settled! ✓');
    goBack();
  };

  const handleDelete = () => {
    deleteDebt(debt.id);
    showToast('Debt deleted');
    goBack();
  };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={goBack} style={s.backBtn}>
          <Text style={s.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Debt Details</Text>
        <TouchableOpacity onPress={() => setConf('del')}>
          <Text style={{ color: Colors.red, fontSize: fs(20) }}>🗑</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.body}>
        {/* Customer card */}
        <View style={s.card}>
          <View style={s.row}>
            <View style={[s.avatar, { backgroundColor: cust?.color ?? Colors.mid }]}>
              <Text style={s.avatarText}>{cust?.initials ?? '??'}</Text>
            </View>
            <View>
              <Text style={s.custName}>{cust?.name}</Text>
              <Text style={s.custPhone}>{cust?.phone ?? '—'}</Text>
            </View>
          </View>
          <View style={s.divider} />
          <View style={s.grid}>
            {([['Amount', fmt(debt.amount)], ['Status', debt.status], ['Date', debt.date], ['Due Date', debt.due || '—']] as const).map(([l, v]) => (
              <View key={l}>
                <Text style={s.detailLabel}>{l}</Text>
                <Text style={s.detailValue}>{v}</Text>
              </View>
            ))}
          </View>
          {!!debt.desc && (
            <>
              <View style={s.divider} />
              <Text style={s.detailLabel}>Description</Text>
              <Text style={s.detailValue}>{debt.desc}</Text>
            </>
          )}
        </View>

        {/* Actions */}
        {debt.status !== 'settled' ? (
          <View style={s.actions}>
            <TouchableOpacity onPress={() => go('partialPayment', { debt, cust })} style={s.btnPrimary}>
              <Text style={s.btnPrimaryText}>💳  Record Payment</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setConf('settle')} style={s.btnSecondary}>
              <Text style={s.btnSecondaryText}>Mark as Fully Settled ✓</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.settledBox}>
            <Text style={s.settledText}>✅  This debt has been settled</Text>
          </View>
        )}
      </ScrollView>

      {/* Confirm modals */}
      {conf === 'settle' && (
        <Modal transparent animationType="fade" visible>
          <View style={s.overlay}>
            <View style={s.confirmBox}>
              <Text style={s.confirmTitle}>Mark as Settled?</Text>
              <Text style={s.confirmMsg}>Mark {fmt(debt.amount)} owed by {cust?.name} as fully settled?</Text>
              <View style={s.confirmBtns}>
                <TouchableOpacity onPress={() => setConf(null)} style={s.cancelBtn}>
                  <Text style={s.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSettle} style={s.okBtnGreen}>
                  <Text style={s.okText}>Mark Settled</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      {conf === 'del' && (
        <Modal transparent animationType="fade" visible>
          <View style={s.overlay}>
            <View style={s.confirmBox}>
              <Text style={s.confirmTitle}>Delete Debt?</Text>
              <Text style={s.confirmMsg}>Permanently delete this {fmt(debt.amount)} debt? This cannot be undone.</Text>
              <View style={s.confirmBtns}>
                <TouchableOpacity onPress={() => setConf(null)} style={s.cancelBtn}>
                  <Text style={s.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete} style={s.okBtnRed}>
                  <Text style={s.okText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  root:           { flex: 1, backgroundColor: Colors.bg },
  header:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingVertical: scale(12), backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:        { width: scale(36), height: scale(36), borderRadius: scale(18), backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' },
  backIcon:       { fontSize: fs(26), color: Colors.text, lineHeight: scale(32) },
  headerTitle:    { fontSize: fs(17), fontWeight: '700', color: Colors.text },
  body:           { padding: scale(16), paddingBottom: scale(60), gap: scale(12) },
  card:           { backgroundColor: '#fff', borderRadius: scale(16), padding: scale(16), shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  row:            { flexDirection: 'row', alignItems: 'center', gap: scale(12), marginBottom: scale(14) },
  avatar:         { width: scale(50), height: scale(50), borderRadius: scale(25), alignItems: 'center', justifyContent: 'center' },
  avatarText:     { color: '#fff', fontWeight: '700', fontSize: fs(18) },
  custName:       { fontSize: fs(16), fontWeight: '700', color: Colors.text },
  custPhone:      { fontSize: fs(12), color: Colors.light },
  divider:        { height: 1, backgroundColor: Colors.border, marginVertical: scale(12) },
  grid:           { flexDirection: 'row', flexWrap: 'wrap', gap: scale(14) },
  detailLabel:    { fontSize: fs(11), color: Colors.light, marginBottom: scale(3), width: '48%' },
  detailValue:    { fontSize: fs(14), fontWeight: '600', color: Colors.text, width: '48%' },
  actions:        { gap: scale(10) },
  btnPrimary:     { backgroundColor: Colors.g1, borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center', shadowColor: Colors.g1, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 8, elevation: 6 },
  btnPrimaryText: { color: '#fff', fontSize: fs(15), fontWeight: '700' },
  btnSecondary:   { backgroundColor: '#EEF5F1', borderRadius: scale(13), paddingVertical: scale(14), alignItems: 'center' },
  btnSecondaryText: { color: Colors.g1, fontSize: fs(15), fontWeight: '600' },
  settledBox:     { backgroundColor: '#E8F5E9', borderRadius: scale(14), padding: scale(14), alignItems: 'center' },
  settledText:    { color: Colors.g1, fontWeight: '600', fontSize: fs(13) },
  overlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.46)', alignItems: 'center', justifyContent: 'center', padding: scale(28) },
  confirmBox:     { backgroundColor: '#fff', borderRadius: scale(20), padding: scale(24), width: '100%' },
  confirmTitle:   { fontSize: fs(16), fontWeight: '700', color: Colors.text, marginBottom: scale(8) },
  confirmMsg:     { fontSize: fs(13), color: Colors.mid, lineHeight: scale(20), marginBottom: scale(22) },
  confirmBtns:    { flexDirection: 'row', gap: scale(10) },
  cancelBtn:      { flex: 1, backgroundColor: '#EEF5F1', borderRadius: scale(12), paddingVertical: scale(12), alignItems: 'center' },
  cancelText:     { color: Colors.g1, fontWeight: '600', fontSize: fs(14) },
  okBtnGreen:     { flex: 1, backgroundColor: Colors.g1, borderRadius: scale(12), paddingVertical: scale(12), alignItems: 'center' },
  okBtnRed:       { flex: 1, backgroundColor: Colors.red, borderRadius: scale(12), paddingVertical: scale(12), alignItems: 'center' },
  okText:         { color: '#fff', fontWeight: '700', fontSize: fs(14) },
});

export default DebtDetailScreen;
