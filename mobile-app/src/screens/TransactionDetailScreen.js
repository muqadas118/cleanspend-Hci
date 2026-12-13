import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, formatDateShort, relDate } from '../store';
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

export default function TransactionDetailScreen() {
  const {
    state,
    theme,
    currentRoute,
    goBack,
    navigate,
    formatMoney,
    getCategory,
    getWallet,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;

  const txId = currentRoute.params?.txId;
  const tx = state.transactions.find((t) => t.id === txId) || state.transactions[0];

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(tx ? tx.title : '');
  const [amount, setAmount] = useState(tx ? String(tx.amount) : '');
  const [categoryId, setCategoryId] = useState(tx ? tx.categoryId : 'groceries');
  const [walletId, setWalletId] = useState(tx ? tx.walletId : state.wallets[0]?.id);
  const [date, setDate] = useState(tx ? tx.date : '');
  const [note, setNote] = useState(tx ? tx.note || '' : '');
  const [errors, setErrors] = useState({});

  if (!tx) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
        <MobileHeader title="Transaction" onBack={goBack} />
        <ScreenScroll>
          <Card>
            <Text style={{ fontSize: fs(15), fontWeight: '700', color: colors.textPrimary }}>
              Transaction not found
            </Text>
            <PrimaryButton
              label="Back to Ledger"
              variant="secondary"
              onPress={() => navigate('Transactions')}
              style={{ marginTop: 12 }}
            />
          </Card>
        </ScreenScroll>
      </View>
    );
  }

  const cat = getCategory(tx.categoryId);
  const wal = getWallet(tx.walletId);
  const isInc = tx.type === 'income';
  const eligibleCats = state.categories.filter((c) => c.type === tx.type);

  function handleSave() {
    const num = Number(amount);
    const nextErr = {};
    if (title.trim().length < 2) nextErr.title = 'Enter a valid description (min. 2 characters).';
    if (!num || num <= 0) nextErr.amount = 'Enter a positive amount.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) nextErr.date = 'Use YYYY-MM-DD date format.';
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    updateTransaction(tx.id, {
      title: title.trim(),
      amount: Math.round(num),
      categoryId,
      walletId,
      date: date.trim(),
      note: note.trim(),
    });
    setEditing(false);
    showSnackbar('Transaction updated and wallet balance reconciled.');
  }

  function handleDuplicate() {
    const copy = addTransaction({
      type: tx.type,
      title: tx.title,
      amount: tx.amount,
      categoryId: tx.categoryId,
      walletId: tx.walletId,
      date: relDate(new Date().getDate()),
      note: tx.note || '',
    });
    navigate('Transactions');
    showSnackbar(`Duplicated "${copy.title}" for today (${formatMoney(copy.amount)}).`, {
      actionLabel: 'Undo',
      onAction: () => {
        deleteTransaction(copy.id);
        showSnackbar('Duplicate entry undone.');
      },
    });
  }

  function handleDelete() {
    const res = deleteTransaction(tx.id);
    if (!res || !res.removed) return;
    navigate('Transactions');
    showSnackbar(`Deleted "${res.removed.title}".`, {
      actionLabel: 'Undo',
      onAction: () => {
        restoreTransaction(res.removed, res.index);
        showSnackbar(`Restored "${res.removed.title}".`);
      },
    });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title={editing ? 'Edit Entry' : 'Transaction Details'}
        subtitle={tx.id}
        onBack={() => (editing ? setEditing(false) : goBack())}
        rightAction={
          !editing ? (
            <TouchableOpacity
              onPress={() => setEditing(true)}
              accessibilityRole="button"
              accessibilityLabel="Edit transaction"
              style={[styles.topAction, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}
            >
              <Feather name="edit-2" size={14} color={colors.primary} />
              <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.primary }}>Edit</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <ScreenScroll>
        {!editing ? (
          <>
            {/* Hero Summary Card */}
            <Card style={{ padding: 20 }}>
              <View style={styles.heroTop}>
                <CategoryIcon icon={cat.icon} color={cat.color} size={46} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Badge label={isInc ? 'Income Entry' : 'Expense Entry'} tone={isInc ? 'safe' : 'warn'} />
                  <Text
                    style={{
                      fontSize: fs(18),
                      fontWeight: '800',
                      color: colors.textPrimary,
                      marginTop: 5,
                    }}
                  >
                    {tx.title}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.amountBanner,
                  { backgroundColor: colors.bgCanvas, borderColor: colors.border },
                ]}
              >
                <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
                  RECORDED AMOUNT
                </Text>
                <Text
                  style={[
                    TABULAR,
                    {
                      fontSize: fs(28),
                      fontWeight: '800',
                      color: isInc ? colors.primary : colors.textPrimary,
                      marginTop: 4,
                    },
                  ]}
                >
                  {isInc ? '+' : '-'}
                  {formatMoney(tx.amount)}
                </Text>
              </View>

              {/* Metadata Grid */}
              <View style={styles.metaGrid}>
                <View style={[styles.metaCell, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}>
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>CATEGORY</Text>
                  <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary, marginTop: 3 }}>
                    {cat.name}
                  </Text>
                </View>
                <View style={[styles.metaCell, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}>
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>WALLET</Text>
                  <Text style={{ fontSize: fs(13), fontWeight: '700', color: colors.textPrimary, marginTop: 3 }}>
                    {wal.name}
                  </Text>
                </View>
                <View style={[styles.metaCell, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}>
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>DATE</Text>
                  <Text style={[TABULAR, { fontSize: fs(13), fontWeight: '700', color: colors.textPrimary, marginTop: 3 }]}>
                    {formatDateShort(tx.date)}
                  </Text>
                </View>
                <View style={[styles.metaCell, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}>
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>REFERENCE</Text>
                  <Text style={[TABULAR, { fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginTop: 3 }]}>
                    {tx.id}
                  </Text>
                </View>
              </View>

              {!!tx.note && (
                <View
                  style={[
                    styles.noteBox,
                    { backgroundColor: colors.bgCanvas, borderColor: colors.border },
                  ]}
                >
                  <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>NOTES</Text>
                  <Text style={{ fontSize: fs(13), color: colors.textSecondary, marginTop: 4, lineHeight: fs(19) }}>
                    {tx.note}
                  </Text>
                </View>
              )}
            </Card>

            <View style={{ gap: 10 }}>
              <PrimaryButton
                label="Edit Transaction Details"
                icon="edit-2"
                onPress={() => setEditing(true)}
              />
              <PrimaryButton
                label="Duplicate Entry for Today"
                variant="secondary"
                icon="copy"
                onPress={handleDuplicate}
              />
              <PrimaryButton
                label="Delete Entry (Undo Supported)"
                variant="dangerSoft"
                icon="trash-2"
                onPress={handleDelete}
              />
            </View>
          </>
        ) : (
          <Card>
            <InputField
              label="Title / Merchant"
              required
              value={title}
              onChangeText={setTitle}
              error={errors.title}
            />
            <InputField
              label="Amount"
              required
              prefix={state.user.currency}
              value={amount}
              onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              error={errors.amount}
              inputStyle={TABULAR}
            />
            <InputField
              label="Date (YYYY-MM-DD)"
              required
              value={date}
              onChangeText={setDate}
              error={errors.date}
              inputStyle={TABULAR}
            />

            <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
              Category
            </Text>
            <View style={styles.chipWrap}>
              {eligibleCats.map((c) => {
                const active = c.id === categoryId;
                return (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => setCategoryId(c.id)}
                    style={[
                      styles.choicePill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: fs(12),
                        fontWeight: '700',
                        color: active ? colors.primary : colors.textSecondary,
                      }}
                    >
                      {c.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
              Wallet / Account
            </Text>
            <View style={styles.chipWrap}>
              {state.wallets.map((w) => {
                const active = w.id === walletId;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setWalletId(w.id)}
                    style={[
                      styles.choicePill,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: fs(12),
                        fontWeight: '700',
                        color: active ? colors.primary : colors.textSecondary,
                      }}
                    >
                      {w.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <InputField
              label="Notes"
              value={note}
              onChangeText={setNote}
              multiline
              placeholder="Optional note..."
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setEditing(false)} />
              <PrimaryButton label="Save Changes" icon="check" onPress={handleSave} style={{ flex: 1 }} />
            </View>
          </Card>
        )}
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  topAction: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  amountBanner: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaCell: {
    width: '48.5%',
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  noteBox: {
    marginTop: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 14,
  },
  choicePill: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
