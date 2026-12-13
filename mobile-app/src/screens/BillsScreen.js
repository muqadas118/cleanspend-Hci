import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, currentMonthKey, formatMonthLabel, relDate } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

export default function BillsScreen() {
  const {
    state,
    setState,
    theme,
    goBack,
    formatMoney,
    getCategory,
    getWallet,
    addTransaction,
    deleteTransaction,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;
  const mk = currentMonthKey();

  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [nbName, setNbName] = useState('');
  const [nbAmount, setNbAmount] = useState('');
  const [nbDay, setNbDay] = useState('20');
  const [nbCat, setNbCat] = useState('utilities');
  const [nbWallet, setNbWallet] = useState(state.wallets[0]?.id || 'w-hbl');

  const allBills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const paidBills = allBills.filter((b) => b.paidMonth === mk);
  const dueBills = allBills.filter((b) => b.paidMonth !== mk);

  const totalDueAmt = dueBills.reduce((s, b) => s + Number(b.amount), 0);
  const totalPaidAmt = paidBills.reduce((s, b) => s + Number(b.amount), 0);

  const visible = filter === 'due' ? dueBills : filter === 'paid' ? paidBills : allBills;

  function handleMarkPaid(bill) {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === bill.id ? { ...b, paidMonth: mk } : b)),
    }));

    const logged = addTransaction({
      type: 'expense',
      title: `${bill.name} (Recurring Bill)`,
      amount: bill.amount,
      categoryId: bill.categoryId,
      walletId: bill.walletId,
      date: relDate(new Date().getDate()),
      note: 'Auto-logged from Recurring Bills',
    });

    showSnackbar(`Paid "${bill.name}" (${formatMoney(bill.amount)}) — logged in Ledger.`, {
      actionLabel: 'Undo',
      onAction: () => {
        setState((prev) => ({
          ...prev,
          bills: prev.bills.map((b) => (b.id === bill.id ? { ...b, paidMonth: '' } : b)),
        }));
        deleteTransaction(logged.id);
        showSnackbar(`Undid payment for "${bill.name}".`);
      },
    });
  }

  function handleMarkUnpaid(bill) {
    setState((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === bill.id ? { ...b, paidMonth: '' } : b)),
    }));
    showSnackbar(`Marked "${bill.name}" as unpaid for this month.`);
  }

  function handleDeleteBill(bill) {
    const idx = state.bills.findIndex((b) => b.id === bill.id);
    setState((prev) => ({ ...prev, bills: prev.bills.filter((b) => b.id !== bill.id) }));
    showSnackbar(`Removed "${bill.name}".`, {
      actionLabel: 'Undo',
      onAction: () => {
        setState((prev) => {
          const next = [...prev.bills];
          next.splice(Math.min(idx, next.length), 0, bill);
          return { ...prev, bills: next };
        });
      },
    });
  }

  function handleAddBill() {
    const amt = Math.round(Number(nbAmount));
    const day = Math.min(28, Math.max(1, Math.round(Number(nbDay) || 1)));
    if (nbName.trim().length < 2 || !amt || amt <= 0) {
      showSnackbar('Enter a valid bill name and amount.');
      return;
    }

    const newBill = {
      id: 'b-' + Date.now(),
      name: nbName.trim(),
      amount: amt,
      dueDay: day,
      categoryId: nbCat,
      walletId: nbWallet,
      paidMonth: '',
    };
    setState((prev) => ({ ...prev, bills: [...prev.bills, newBill] }));
    setNbName('');
    setNbAmount('');
    setNbDay('20');
    setModalOpen(false);
    showSnackbar(`Scheduled "${newBill.name}" for Day ${day} monthly.`);
  }

  const expCats = state.categories.filter((c) => c.type === 'expense');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Recurring Bills"
        subtitle={formatMonthLabel(mk)}
        onBack={goBack}
        rightAction={
          <TouchableOpacity
            onPress={() => setModalOpen(true)}
            accessibilityRole="button"
            style={[styles.topAddBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={15} color={colors.textOnPrimary} />
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textOnPrimary }}>Add</Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll>
        {/* Summary Pair */}
        <View style={styles.sumRow}>
          <View style={[styles.sumBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>PAID THIS MONTH</Text>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.primary, marginTop: 3 }]}>
              {formatMoney(totalPaidAmt)}
            </Text>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, marginTop: 2 }}>{paidBills.length} settled</Text>
          </View>
          <View style={[styles.sumBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>REMAINING DUE</Text>
            <Text style={[TABULAR, { fontSize: fs(17), fontWeight: '800', color: colors.accent, marginTop: 3 }]}>
              {formatMoney(totalDueAmt)}
            </Text>
            <Text style={{ fontSize: fs(11), color: colors.textMuted, marginTop: 2 }}>{dueBills.length} upcoming</Text>
          </View>
        </View>

        {/* Filter Segmented Control */}
        <View style={[styles.segmented, { backgroundColor: colors.bgSubtle, borderColor: colors.border }]}>
          {[
            { key: 'all', label: `All (${allBills.length})` },
            { key: 'due', label: `Due (${dueBills.length})` },
            { key: 'paid', label: `Paid (${paidBills.length})` },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[styles.segBtn, active && { backgroundColor: colors.bgSurface }]}
              >
                <Text
                  style={{
                    fontSize: fs(12.5),
                    fontWeight: '700',
                    color: active ? colors.textPrimary : colors.textSecondary,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bill Cards */}
        {visible.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
            <Feather name="check-circle" size={28} color={colors.primary} />
            <Text style={{ fontSize: fs(15), fontWeight: '700', color: colors.textPrimary, marginTop: 8 }}>
              No bills in this view
            </Text>
            <Text style={{ fontSize: fs(12.5), color: colors.textMuted, textAlign: 'center', marginTop: 4 }}>
              {filter === 'due' ? 'Every recurring bill for this month is already settled!' : 'Schedule a monthly bill to track due dates.'}
            </Text>
          </Card>
        ) : (
          visible.map((bill) => {
            const isPaid = bill.paidMonth === mk;
            const cat = getCategory(bill.categoryId);
            const wal = getWallet(bill.walletId);
            const diffDays = Number(bill.dueDay) - new Date().getDate();
            let statusLabel = 'Paid';
            let statusTone = 'safe';
            if (!isPaid) {
              if (diffDays < 0) {
                statusLabel = `Overdue by ${Math.abs(diffDays)}d`;
                statusTone = 'danger';
              } else if (diffDays === 0) {
                statusLabel = 'Due Today';
                statusTone = 'danger';
              } else if (diffDays <= 5) {
                statusLabel = `Due in ${diffDays} day${diffDays === 1 ? '' : 's'}`;
                statusTone = 'warn';
              } else {
                statusLabel = `Due in ${diffDays} days`;
                statusTone = 'neutral';
              }
            }

            return (
              <Card key={bill.id} style={{ padding: 14 }}>
                <View style={styles.billTop}>
                  <View
                    style={[
                      styles.dayBadge,
                      {
                        backgroundColor: isPaid ? colors.primarySoft : colors.bgCanvas,
                        borderColor: isPaid ? colors.primaryBorder : colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 9.5, fontWeight: '700', color: colors.textMuted }}>DAY</Text>
                    <Text style={[TABULAR, { fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }]}>
                      {String(bill.dueDay).padStart(2, '0')}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={{ fontSize: fs(14.5), fontWeight: '800', color: colors.textPrimary }}>
                        {bill.name}
                      </Text>
                      <Badge label={statusLabel} tone={statusTone} />
                    </View>
                    <Text style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 3 }}>
                      {cat.name} · {wal.name}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDeleteBill(bill)}
                    accessibilityLabel={`Remove ${bill.name}`}
                    style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Feather name="trash-2" size={15} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    styles.billBottom,
                    { borderTopColor: colors.border },
                  ]}
                >
                  <Text style={[TABULAR, { fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }]}>
                    {formatMoney(bill.amount)}
                  </Text>
                  {isPaid ? (
                    <PrimaryButton
                      label="Mark Unpaid"
                      variant="secondary"
                      onPress={() => handleMarkUnpaid(bill)}
                      style={{ minHeight: 38, paddingHorizontal: 14 }}
                    />
                  ) : (
                    <PrimaryButton
                      label="Mark as Paid"
                      icon="check"
                      onPress={() => handleMarkPaid(bill)}
                      style={{ minHeight: 38, paddingHorizontal: 14 }}
                    />
                  )}
                </View>
              </Card>
            );
          })
        )}
      </ScreenScroll>

      {/* Add Recurring Bill Modal */}
      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>
                Schedule Recurring Bill
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <InputField label="Bill Name" required value={nbName} onChangeText={setNbName} placeholder="e.g., SNGPL Gas Bill" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1.4 }}>
                <InputField label="Amount" required prefix={state.user.currency} value={nbAmount} onChangeText={(t) => setNbAmount(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
              </View>
              <View style={{ flex: 1 }}>
                <InputField label="Due Day (1–28)" required value={nbDay} onChangeText={(t) => setNbDay(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
              </View>
            </View>

            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 6 }}>
              Category
            </Text>
            <View style={styles.pillWrap}>
              {expCats.slice(0, 6).map((c) => {
                const active = c.id === nbCat;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setNbCat(c.id)}
                    style={[
                      styles.miniPill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: active ? colors.primary : colors.textSecondary }}>
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 6 }}>
              Default Wallet
            </Text>
            <View style={styles.pillWrap}>
              {state.wallets.map((w) => {
                const active = w.id === nbWallet;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setNbWallet(w.id)}
                    style={[
                      styles.miniPill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: active ? colors.primary : colors.textSecondary }}>
                      {w.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setModalOpen(false)} />
              <PrimaryButton label="Save Bill" icon="check" onPress={handleAddBill} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  topAddBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sumRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  sumBox: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 11,
    borderWidth: 1,
    marginBottom: 14,
  },
  segBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  billTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayBadge: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  billBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26,29,26,0.52)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  miniPill: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
