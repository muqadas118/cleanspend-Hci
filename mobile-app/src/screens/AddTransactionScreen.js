import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, relDate } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  ProgressBar,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

const QUICK_AMOUNTS = [500, 1000, 2500, 5000, 10000];
const QUICK_PRESET_TITLES = [
  { label: 'Grocery Run', cat: 'groceries' },
  { label: 'Fuel Refill', cat: 'transport' },
  { label: 'Coffee & Snacks', cat: 'leisure' },
  { label: 'Bill Payment', cat: 'utilities' },
];

export default function AddTransactionScreen() {
  const {
    state,
    theme,
    navigate,
    formatMoney,
    getCategory,
    getWallet,
    getCategorySpending,
    addTransaction,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;
  const scrollRef = useRef(null);
  const amountRef = useRef(null);
  const titleRef = useRef(null);

  const [txType, setTxType] = useState('expense');
  const [amountStr, setAmountStr] = useState('');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('groceries');
  const [walletId, setWalletId] = useState(state.wallets[0]?.id || 'w-hbl');
  const [date, setDate] = useState(relDate(new Date().getDate()));
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});

  const filteredCats = state.categories.filter((c) => c.type === txType);
  const activeCatId = filteredCats.some((c) => c.id === categoryId)
    ? categoryId
    : filteredCats[0]?.id || 'groceries';

  const cat = getCategory(activeCatId);
  const wallet = getWallet(walletId);
  const amtNum = Math.max(0, Number(amountStr) || 0);

  // Live Budget Impact Preview Calculations (HCI Error Prevention)
  const currentSpent = getCategorySpending(cat.id);
  const projectedSpent = currentSpent + amtNum;
  const limit = Number(cat.budget) || 0;
  const projectedPct = limit > 0 ? Math.round((projectedSpent / limit) * 100) : 0;
  const impactTone =
    txType === 'income'
      ? 'safe'
      : limit > 0 && projectedPct >= 100
      ? 'danger'
      : limit > 0 && projectedPct >= state.user.alertThreshold
      ? 'warn'
      : 'safe';

  const afterWalletBal = Number(wallet.balance) + (txType === 'income' ? amtNum : -amtNum);

  function switchType(nextType) {
    setTxType(nextType);
    const first = state.categories.find((c) => c.type === nextType);
    if (first) setCategoryId(first.id);
  }

  function handleCopyLast() {
    const lastExp = state.transactions.find((t) => t.type === 'expense');
    if (!lastExp) {
      showSnackbar('No previous expense found to copy.');
      return;
    }
    setTxType('expense');
    setAmountStr(String(lastExp.amount));
    setTitle(lastExp.title);
    setCategoryId(lastExp.categoryId);
    setWalletId(lastExp.walletId);
    setNote(lastExp.note || '');
    setErrors({});
    showSnackbar(`Copied "${lastExp.title}" (${formatMoney(lastExp.amount)}).`);
  }

  function handleSave(stayOnPage) {
    const nextErr = {};
    if (!amtNum || amtNum <= 0) nextErr.amount = 'Enter a positive amount greater than 0.';
    if (title.trim().length < 2) nextErr.title = 'Enter a short merchant or description (min. 2 chars).';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) nextErr.date = 'Use YYYY-MM-DD format.';
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) {
      showSnackbar('Please correct the highlighted fields before saving.');
      if (scrollRef.current && scrollRef.current.scrollTo) {
        scrollRef.current.scrollTo({ y: 120, animated: true });
      }
      if (nextErr.amount && amountRef.current) {
        amountRef.current.focus();
      } else if (nextErr.title && titleRef.current) {
        titleRef.current.focus();
      }
      return;
    }

    const saved = addTransaction({
      type: txType,
      title: title.trim(),
      amount: amtNum,
      categoryId: activeCatId,
      walletId,
      date: date.trim(),
      note: note.trim(),
    });

    if (stayOnPage) {
      setAmountStr('');
      setTitle('');
      setNote('');
      showSnackbar(`Saved ${formatMoney(saved.amount)} — ready for next entry.`);
    } else {
      navigate('Transactions');
      showSnackbar(`Recorded "${saved.title}" (${formatMoney(saved.amount)}).`);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bgCanvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <MobileHeader
        title="Add Transaction"
        subtitle="Live budget impact preview"
        onBack={() => navigate('Dashboard')}
        rightAction={
          <TouchableOpacity
            onPress={handleCopyLast}
            accessibilityRole="button"
            accessibilityLabel="Copy last expense"
            style={[
              styles.copyLastBtn,
              { backgroundColor: colors.bgCanvas, borderColor: colors.borderStrong },
            ]}
          >
            <Feather name="copy" size={13} color={colors.primary} />
            <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.primary }}>
              Copy Last
            </Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll scrollRef={scrollRef}>
        {/* Expense / Income Segmented Toggle */}
        <View style={[styles.segmented, { backgroundColor: colors.bgSubtle, borderColor: colors.border }]}>
          {[
            { key: 'expense', label: 'Expense', activeColor: colors.accent },
            { key: 'income', label: 'Income', activeColor: colors.primary },
          ].map((tab) => {
            const active = txType === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => switchType(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.segBtn,
                  active && { backgroundColor: colors.bgSurface },
                ]}
              >
                <Text
                  style={{
                    fontSize: fs(13.5),
                    fontWeight: '700',
                    color: active ? tab.activeColor : colors.textSecondary,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Live Budget Impact Preview Card (Signature HCI Error Prevention Feature) */}
        <Card
          style={{
            backgroundColor:
              impactTone === 'danger'
                ? colors.dangerSoft
                : impactTone === 'warn'
                ? colors.accentSoft
                : colors.bgSurface,
            borderColor:
              impactTone === 'danger'
                ? colors.dangerBorder
                : impactTone === 'warn'
                ? colors.accentBorder
                : colors.border,
          }}
        >
          <View style={styles.rowBetween}>
            <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
              LIVE BUDGET IMPACT
            </Text>
            <Badge
              label={
                txType === 'income'
                  ? 'Income Boost'
                  : impactTone === 'danger'
                  ? 'Over Budget'
                  : impactTone === 'warn'
                  ? 'Near Limit'
                  : 'Within Limit'
              }
              tone={impactTone}
            />
          </View>

          {txType === 'expense' ? (
            <View style={{ marginTop: 8 }}>
              <View style={[styles.rowBetween, { marginBottom: 6 }]}>
                <Text style={{ fontSize: fs(13.5), fontWeight: '700', color: colors.textPrimary }}>
                  {cat.name}
                </Text>
                <Text style={[TABULAR, { fontSize: fs(13), fontWeight: '700', color: colors.textPrimary }]}>
                  {formatMoney(projectedSpent)}{' '}
                  <Text style={{ fontWeight: '400', color: colors.textMuted }}>
                    / {limit > 0 ? formatMoney(limit) : 'No cap'}
                  </Text>
                </Text>
              </View>
              <ProgressBar pct={projectedPct} tone={impactTone} height={8} />
              <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary, marginTop: 6 }]}>
                {limit > 0 && projectedPct >= 100
                  ? `Exceeds limit by ${formatMoney(projectedSpent - limit)} after saving.`
                  : limit > 0
                  ? `${projectedPct}% used · ${formatMoney(limit - projectedSpent)} remaining.`
                  : 'Recorded cleanly in your monthly ledger.'}
              </Text>
            </View>
          ) : (
            <Text style={[TABULAR, { fontSize: fs(14), fontWeight: '700', color: colors.primary, marginTop: 8 }]}>
              +{formatMoney(amtNum)} added to {wallet.name}
            </Text>
          )}

          <View
            style={[
              styles.rowBetween,
              { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
            ]}
          >
            <Text style={{ fontSize: fs(12), color: colors.textSecondary }}>
              {wallet.name} after entry
            </Text>
            <Text
              style={[
                TABULAR,
                {
                  fontSize: fs(13),
                  fontWeight: '800',
                  color: afterWalletBal < 0 ? colors.danger : colors.textPrimary,
                },
              ]}
            >
              {formatMoney(afterWalletBal)}
            </Text>
          </View>
        </Card>

        {/* Main Entry Form Card */}
        <Card>
          <InputField
            inputRef={amountRef}
            label="Amount"
            required
            prefix={state.user.currency}
            value={amountStr}
            onChangeText={(t) => {
              setAmountStr(t.replace(/[^0-9]/g, ''));
              if (errors.amount) setErrors((e) => ({ ...e, amount: null }));
            }}
            placeholder="0"
            keyboardType="numeric"
            error={errors.amount}
            inputStyle={[TABULAR, { fontSize: fs(20), fontWeight: '800' }]}
          />

          {/* Quick Amount Preset Chips (Fitts's & Hick's Law) */}
          <View style={styles.presetRow}>
            {QUICK_AMOUNTS.map((val) => (
              <TouchableOpacity
                key={val}
                onPress={() => {
                  setAmountStr(String(amtNum + val));
                  if (errors.amount) setErrors((e) => ({ ...e, amount: null }));
                }}
                style={[styles.presetChip, { backgroundColor: colors.bgCanvas, borderColor: colors.borderStrong }]}
              >
                <Text style={[TABULAR, { fontSize: fs(12), fontWeight: '700', color: colors.textSecondary }]}>
                  +{val.toLocaleString()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <InputField
            inputRef={titleRef}
            label="Title / Merchant"
            required
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              if (errors.title) setErrors((e) => ({ ...e, title: null }));
            }}
            placeholder="e.g., Imtiaz Grocery Run or PSO Fuel"
            error={errors.title}
          />

          {txType === 'expense' && (
            <View style={[styles.presetRow, { marginTop: -6, marginBottom: 14 }]}>
              {QUICK_PRESET_TITLES.map((item) => (
                <TouchableOpacity
                  key={item.label}
                  onPress={() => {
                    setTitle(item.label);
                    setCategoryId(item.cat);
                    if (errors.title) setErrors((e) => ({ ...e, title: null }));
                  }}
                  style={[
                    styles.presetChip,
                    { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
                  ]}
                >
                  <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.primary }}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Visual Category Grid (Recognition rather than Recall) */}
          <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
            Category <Text style={{ color: colors.danger }}>*</Text>
          </Text>
          <View style={styles.catGrid}>
            {filteredCats.map((item) => {
              const selected = item.id === activeCatId;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setCategoryId(item.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[
                    styles.catOption,
                    {
                      backgroundColor: selected ? colors.primarySoft : colors.bgCanvas,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Feather name={item.icon} size={18} color={selected ? colors.primary : item.color} />
                  <Text
                    numberOfLines={2}
                    style={{
                      fontSize: fs(11),
                      fontWeight: '700',
                      color: selected ? colors.primary : colors.textSecondary,
                      textAlign: 'center',
                      marginTop: 5,
                    }}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Wallet Selection Pills */}
          <Text style={{ fontSize: fs(13), fontWeight: '600', color: colors.textPrimary, marginBottom: 8 }}>
            Wallet / Account <Text style={{ color: colors.danger }}>*</Text>
          </Text>
          <View style={styles.walletList}>
            {state.wallets.map((w) => {
              const selected = w.id === walletId;
              return (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setWalletId(w.id)}
                  style={[
                    styles.walletChip,
                    {
                      backgroundColor: selected ? colors.primarySoft : colors.bgCanvas,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: fs(12.5),
                      fontWeight: '700',
                      color: selected ? colors.primary : colors.textPrimary,
                    }}
                  >
                    {w.name}
                  </Text>
                  <Text style={[TABULAR, { fontSize: fs(11.5), color: colors.textMuted }]}>
                    {formatMoney(w.balance)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <InputField
            label="Date (YYYY-MM-DD)"
            required
            value={date}
            onChangeText={setDate}
            error={errors.date}
            inputStyle={TABULAR}
          />

          <InputField
            label="Notes (Optional)"
            value={note}
            onChangeText={setNote}
            placeholder="Receipt detail or context..."
            multiline
          />

          <PrimaryButton
            label={txType === 'expense' ? 'Save Expense' : 'Save Income'}
            icon="check"
            onPress={() => handleSave(false)}
            style={{ marginBottom: 10 }}
          />
          <PrimaryButton
            label="Save & Add Another"
            variant="secondary"
            icon="plus"
            onPress={() => handleSave(true)}
          />
        </Card>
      </ScreenScroll>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  copyLastBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  segBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: -6,
    marginBottom: 14,
  },
  presetChip: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  catOption: {
    width: '31.5%',
    minHeight: 74,
    borderRadius: 10,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  walletChip: {
    width: '48.5%',
    minHeight: 52,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
