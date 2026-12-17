import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  CategoryIcon,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

const ACCENT_PALETTE = ['#1B7A54', '#2B8A8A', '#D99B26', '#6E5D4F', '#65A34E', '#45B08C'];

export default function WalletsScreen() {
  const { state, setState, theme, goBack, navigate, formatMoney, getTotalBalance, showSnackbar } =
    useClearSpend();
  const { colors, fs } = theme;

  const [transferOpen, setTransferOpen] = useState(false);
  const [fromId, setFromId] = useState(state.wallets[0]?.id || '');
  const [toId, setToId] = useState(state.wallets[1]?.id || '');
  const [trAmount, setTrAmount] = useState('');

  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [nwName, setNwName] = useState('');
  const [nwType, setNwType] = useState('Bank');
  const [nwBal, setNwBal] = useState('10000');

  const [addCatOpen, setAddCatOpen] = useState(false);
  const [ncName, setNcName] = useState('');
  const [ncType, setNcType] = useState('expense');
  const [ncBudget, setNcBudget] = useState('5000');

  const totalBalance = getTotalBalance();
  const positiveSum = state.wallets.reduce((s, w) => s + Math.max(0, Number(w.balance)), 0) || 1;

  function openTransfer(defaultFrom) {
    const startFrom = defaultFrom || state.wallets[0]?.id || '';
    const other = state.wallets.find((w) => w.id !== startFrom);
    setFromId(startFrom);
    setToId(other ? other.id : startFrom);
    setTrAmount('');
    setTransferOpen(true);
  }

  function handleTransfer() {
    const amt = Math.round(Number(trAmount));
    if (fromId === toId) {
      showSnackbar('Choose two different accounts for transfer.');
      return;
    }
    if (!amt || amt <= 0) {
      showSnackbar('Enter a positive transfer amount.');
      return;
    }
    const fromW = state.wallets.find((w) => w.id === fromId);
    const toW = state.wallets.find((w) => w.id === toId);
    if (!fromW || !toW) return;
    if (amt > fromW.balance) {
      showSnackbar(`Insufficient balance in ${fromW.name}.`);
      return;
    }

    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => {
        if (w.id === fromId) return { ...w, balance: w.balance - amt };
        if (w.id === toId) return { ...w, balance: w.balance + amt };
        return w;
      }),
    }));
    setTransferOpen(false);
    showSnackbar(`Transferred ${formatMoney(amt)} to ${toW.name}.`, {
      actionLabel: 'Undo',
      onAction: () => {
        setState((prev) => ({
          ...prev,
          wallets: prev.wallets.map((w) => {
            if (w.id === fromId) return { ...w, balance: w.balance + amt };
            if (w.id === toId) return { ...w, balance: w.balance - amt };
            return w;
          }),
        }));
        showSnackbar('Transfer reversed.');
      },
    });
  }

  function handleAddWallet() {
    const bal = Math.max(0, Math.round(Number(nwBal) || 0));
    if (nwName.trim().length < 2) {
      showSnackbar('Enter a valid account name.');
      return;
    }
    const w = {
      id: 'w-' + Date.now(),
      name: nwName.trim(),
      type: nwType,
      balance: bal,
      accent: ACCENT_PALETTE[state.wallets.length % ACCENT_PALETTE.length],
    };
    setState((prev) => ({ ...prev, wallets: [...prev.wallets, w] }));
    setNwName('');
    setNwBal('10000');
    setAddWalletOpen(false);
    showSnackbar(`Added "${w.name}" (${formatMoney(w.balance)}).`);
  }

  function handleAddCategory() {
    if (ncName.trim().length < 2) {
      showSnackbar('Enter a category name.');
      return;
    }
    const cat = {
      id: 'cat-' + Date.now(),
      name: ncName.trim(),
      type: ncType,
      icon: ncType === 'income' ? 'trending-up' : 'tag',
      color: ACCENT_PALETTE[state.categories.length % ACCENT_PALETTE.length],
      budget: ncType === 'expense' ? Math.max(0, Math.round(Number(ncBudget) || 0)) : 0,
    };
    setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    setNcName('');
    setNcBudget('5000');
    setAddCatOpen(false);
    showSnackbar(`Added custom category "${cat.name}".`);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Wallets & Categories"
        subtitle={`${state.wallets.length} accounts reconciled`}
        onBack={goBack}
        rightAction={
          <TouchableOpacity
            onPress={() => openTransfer()}
            accessibilityRole="button"
            style={[styles.topBtn, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}
          >
            <Feather name="repeat" size={14} color={colors.primary} />
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.primary }}>Transfer</Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll>
        {/* Consolidated Balance Banner */}
        <Card>
          <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
            TOTAL LIQUID BALANCE
          </Text>
          <Text style={[TABULAR, { fontSize: fs(26), fontWeight: '800', color: colors.primary, marginTop: 3, marginBottom: 12 }]}>
            {formatMoney(totalBalance)}
          </Text>

          {/* Breakdown Share Bar */}
          <View style={[styles.shareBar, { backgroundColor: colors.bgSubtle }]}>
            {state.wallets.map((w, i) => {
              const pct = Math.max(4, Math.round((Math.max(0, w.balance) / positiveSum) * 100));
              const col = w.accent || ACCENT_PALETTE[i % ACCENT_PALETTE.length];
              return <View key={w.id} style={{ flex: pct, backgroundColor: col, height: '100%' }} />;
            })}
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <PrimaryButton label="Transfer Funds" variant="secondary" icon="repeat" onPress={() => openTransfer()} style={{ flex: 1 }} />
            <PrimaryButton label="Add Wallet" icon="plus" onPress={() => setAddWalletOpen(true)} style={{ flex: 1 }} />
          </View>
        </Card>

        {/* Wallet Account Cards */}
        {state.wallets.map((w, idx) => {
          const col = w.accent || ACCENT_PALETTE[idx % ACCENT_PALETTE.length];
          const txCount = state.transactions.filter((t) => t.walletId === w.id).length;
          return (
            <Card key={w.id} style={{ borderTopWidth: 4, borderTopColor: col }}>
              <View style={styles.rowBetween}>
                <View>
                  <Badge label={w.type} tone="neutral" />
                  <Text style={{ fontSize: fs(15.5), fontWeight: '800', color: colors.textPrimary, marginTop: 6 }}>
                    {w.name}
                  </Text>
                  <Text style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                    {txCount} linked transaction{txCount === 1 ? '' : 's'}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>BALANCE</Text>
                  <Text
                    style={[
                      TABULAR,
                      {
                        fontSize: fs(18),
                        fontWeight: '800',
                        color: w.balance < 0 ? colors.danger : colors.textPrimary,
                        marginTop: 2,
                      },
                    ]}
                  >
                    {formatMoney(w.balance)}
                  </Text>
                </View>
              </View>

              <View style={[styles.walletActions, { borderTopColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigate('AddTransaction')} style={styles.linkTouch}>
                  <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.primary }}>+ Log Entry</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => openTransfer(w.id)} style={styles.linkTouch}>
                  <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textSecondary }}>Transfer &rarr;</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })}

        {/* Categories Section */}
        <Card>
          <View style={[styles.rowBetween, { marginBottom: 12 }]}>
            <View>
              <Text style={{ fontSize: fs(15), fontWeight: '800', color: colors.textPrimary }}>
                Categories
              </Text>
              <Text style={{ fontSize: fs(12), color: colors.textMuted }}>
                {state.categories.length} active ledger tags
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setAddCatOpen(true)}
              style={[styles.topBtn, { backgroundColor: colors.bgCanvas, borderColor: colors.borderStrong }]}
            >
              <Feather name="plus" size={14} color={colors.textPrimary} />
              <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textPrimary }}>Custom</Text>
            </TouchableOpacity>
          </View>

          <View style={{ gap: 8 }}>
            {state.categories.map((c) => (
              <View
                key={c.id}
                style={[styles.catItem, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}
              >
                <CategoryIcon icon={c.icon} color={c.color} size={32} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }}>{c.name}</Text>
                  <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted }]}>
                    {c.type === 'expense'
                      ? c.budget > 0
                        ? `Cap: ${formatMoney(c.budget)}`
                        : 'Flexible expense'
                      : 'Income category'}
                  </Text>
                </View>
                <Badge label={c.type === 'income' ? 'In' : 'Out'} tone={c.type === 'income' ? 'safe' : 'neutral'} />
              </View>
            ))}
          </View>
        </Card>
      </ScreenScroll>

      {/* Transfer Funds Modal */}
      <Modal visible={transferOpen} transparent animationType="fade" onRequestClose={() => setTransferOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 12 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>Transfer Funds</Text>
              <TouchableOpacity onPress={() => setTransferOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 6 }}>From Account</Text>
            <View style={styles.pillWrap}>
              {state.wallets.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setFromId(w.id)}
                  style={[styles.miniPill, { backgroundColor: fromId === w.id ? colors.primarySoft : colors.bgCanvas, borderColor: fromId === w.id ? colors.primary : colors.border }]}
                >
                  <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: fromId === w.id ? colors.primary : colors.textSecondary }}>
                    {w.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 6 }}>To Account</Text>
            <View style={styles.pillWrap}>
              {state.wallets.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setToId(w.id)}
                  style={[styles.miniPill, { backgroundColor: toId === w.id ? colors.primarySoft : colors.bgCanvas, borderColor: toId === w.id ? colors.primary : colors.border }]}
                >
                  <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: toId === w.id ? colors.primary : colors.textSecondary }}>
                    {w.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <InputField label="Amount" required prefix={state.user.currency} value={trAmount} onChangeText={(t) => setTrAmount(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" placeholder="5000" inputStyle={TABULAR} />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setTransferOpen(false)} />
              <PrimaryButton label="Transfer" icon="repeat" onPress={handleTransfer} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Wallet Modal */}
      <Modal visible={addWalletOpen} transparent animationType="fade" onRequestClose={() => setAddWalletOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 12 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>Add Wallet</Text>
              <TouchableOpacity onPress={() => setAddWalletOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <InputField label="Account Name" required value={nwName} onChangeText={setNwName} placeholder="e.g., NayaPay Digital" />
            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 6 }}>Account Type</Text>
            <View style={styles.pillWrap}>
              {['Bank', 'Savings', 'Digital', 'Cash'].map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setNwType(t)}
                  style={[styles.miniPill, { backgroundColor: nwType === t ? colors.primarySoft : colors.bgCanvas, borderColor: nwType === t ? colors.primary : colors.border }]}
                >
                  <Text style={{ fontSize: fs(12), fontWeight: '700', color: nwType === t ? colors.primary : colors.textSecondary }}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <InputField label="Opening Balance" required prefix={state.user.currency} value={nwBal} onChangeText={(t) => setNwBal(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setAddWalletOpen(false)} />
              <PrimaryButton label="Create Wallet" icon="check" onPress={handleAddWallet} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Custom Category Modal */}
      <Modal visible={addCatOpen} transparent animationType="fade" onRequestClose={() => setAddCatOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 12 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>Add Custom Category</Text>
              <TouchableOpacity onPress={() => setAddCatOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <InputField label="Category Name" required value={ncName} onChangeText={setNcName} placeholder="e.g., Family Gifts" />
            <View style={styles.pillWrap}>
              {['expense', 'income'].map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setNcType(t)}
                  style={[styles.miniPill, { backgroundColor: ncType === t ? colors.primarySoft : colors.bgCanvas, borderColor: ncType === t ? colors.primary : colors.border }]}
                >
                  <Text style={{ fontSize: fs(12), fontWeight: '700', color: ncType === t ? colors.primary : colors.textSecondary }}>
                    {t === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {ncType === 'expense' && (
              <InputField label="Monthly Cap" prefix={state.user.currency} value={ncBudget} onChangeText={(t) => setNcBudget(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
            )}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setAddCatOpen(false)} />
              <PrimaryButton label="Save Category" icon="check" onPress={handleAddCategory} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  topBtn: {
    minHeight: 36,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  shareBar: {
    flexDirection: 'row',
    height: 11,
    borderRadius: 999,
    overflow: 'hidden',
    gap: 2,
  },
  walletActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  linkTouch: {
    minHeight: 36,
    justifyContent: 'center',
  },
  catItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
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
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
