import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Circle, Text as SvgText } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, formatDateShort, relDate } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  InputField,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

function GoalRing({ pct, colors, idKey }) {
  const size = 78;
  const stroke = 8.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, pct));
  const offset = circ - (clamped / 100) * circ;
  const gradId = `mRing-${idKey}`;
  const startC = clamped >= 50 ? '#52B788' : '#F4C84A';
  const endC = clamped >= 50 ? '#0F5132' : '#D99B26';

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={startC} />
          <Stop offset="100%" stopColor={endC} />
        </LinearGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.bgSubtle} strokeWidth={stroke} />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${circ.toFixed(1)}`}
        strokeDashoffset={`${offset.toFixed(1)}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <SvgText
        x={size / 2}
        y={size / 2 + 5}
        textAnchor="middle"
        fill={colors.textPrimary}
        fontSize="14"
        fontWeight="800"
      >
        {clamped}%
      </SvgText>
    </Svg>
  );
}

export default function GoalsScreen() {
  const { state, setState, theme, goBack, formatMoney, showSnackbar } = useClearSpend();
  const { colors, fs } = theme;

  const [contribGoal, setContribGoal] = useState(null);
  const [contribAmount, setContribAmount] = useState('5000');
  const [contribWalletId, setContribWalletId] = useState(state.wallets[0]?.id || 'w-hbl');

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [ngName, setNgName] = useState('');
  const [ngTarget, setNgTarget] = useState('');
  const [ngSaved, setNgSaved] = useState('0');
  const [ngDeadline, setNgDeadline] = useState(relDate(28, 6));
  const [ngNote, setNgNote] = useState('');

  const goals = state.goals || [];
  const totalSaved = goals.reduce((s, g) => s + Number(g.saved || 0), 0);
  const totalTarget = goals.reduce((s, g) => s + Number(g.target || 0), 0);
  const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  function confirmContribution() {
    if (!contribGoal) return;
    const amt = Math.round(Number(contribAmount));
    if (!amt || amt <= 0) {
      showSnackbar('Enter a positive contribution amount.');
      return;
    }
    const wallet = state.wallets.find((w) => w.id === contribWalletId);
    if (!wallet || amt > wallet.balance) {
      showSnackbar(`Insufficient balance in ${wallet ? wallet.name : 'selected wallet'}.`);
      return;
    }

    const gId = contribGoal.id;
    const gName = contribGoal.name;
    const wId = wallet.id;
    const wName = wallet.name;

    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === gId ? { ...g, saved: g.saved + amt } : g)),
      wallets: prev.wallets.map((w) => (w.id === wId ? { ...w, balance: w.balance - amt } : w)),
    }));
    setContribGoal(null);
    showSnackbar(`Added ${formatMoney(amt)} to "${gName}" from ${wName}.`, {
      actionLabel: 'Undo',
      onAction: () => {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => (g.id === gId ? { ...g, saved: Math.max(0, g.saved - amt) } : g)),
          wallets: prev.wallets.map((w) => (w.id === wId ? { ...w, balance: w.balance + amt } : w)),
        }));
        showSnackbar('Contribution undone.');
      },
    });
  }

  function handleCreateGoal() {
    const target = Math.round(Number(ngTarget));
    const saved = Math.max(0, Math.round(Number(ngSaved) || 0));
    if (ngName.trim().length < 2 || !target || target <= 0) {
      showSnackbar('Enter a valid goal name and target amount.');
      return;
    }

    const newGoal = {
      id: 'g-' + Date.now(),
      name: ngName.trim(),
      target,
      saved,
      deadline: ngDeadline.trim() || relDate(28, 6),
      note: ngNote.trim(),
    };
    setState((prev) => ({ ...prev, goals: [newGoal, ...prev.goals] }));
    setNgName('');
    setNgTarget('');
    setNgSaved('0');
    setNgNote('');
    setNewModalOpen(false);
    showSnackbar(`Created savings goal "${newGoal.name}".`);
  }

  function handleDeleteGoal(goal) {
    const idx = state.goals.findIndex((g) => g.id === goal.id);
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goal.id) }));
    showSnackbar(`Removed "${goal.name}".`, {
      actionLabel: 'Undo',
      onAction: () => {
        setState((prev) => {
          const next = [...prev.goals];
          next.splice(Math.min(idx, next.length), 0, goal);
          return { ...prev, goals: next };
        });
      },
    });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Savings Goals"
        subtitle={`${goals.length} active milestones`}
        onBack={goBack}
        rightAction={
          <TouchableOpacity
            onPress={() => setNewModalOpen(true)}
            accessibilityRole="button"
            style={[styles.addTopBtn, { backgroundColor: colors.primary }]}
          >
            <Feather name="plus" size={15} color={colors.textOnPrimary} />
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.textOnPrimary }}>New</Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll>
        {/* Summary Strip */}
        <Card>
          <View style={styles.rowBetween}>
            <View>
              <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted, letterSpacing: 0.7 }}>
                TOTAL SAVED ACROSS GOALS
              </Text>
              <Text style={[TABULAR, { fontSize: fs(24), fontWeight: '800', color: colors.primary, marginTop: 3 }]}>
                {formatMoney(totalSaved)}
              </Text>
            </View>
            <Badge label={`${overallPct}% Overall`} tone="safe" />
          </View>
          <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary, marginTop: 6 }]}>
            Combined target: {formatMoney(totalTarget)} · {formatMoney(Math.max(0, totalTarget - totalSaved))} remaining
          </Text>
        </Card>

        {/* Goal Cards */}
        {goals.map((g) => {
          const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
          const remaining = Math.max(0, g.target - g.saved);
          const done = g.saved >= g.target;
          const now = new Date();
          const targetDt = g.deadline
            ? new Date(`${g.deadline}T00:00:00`)
            : new Date(now.getFullYear(), now.getMonth() + 6, 1);
          const monthsLeft = Math.max(
            1,
            (targetDt.getFullYear() - now.getFullYear()) * 12 + (targetDt.getMonth() - now.getMonth())
          );
          const perMonthNeeded = Math.ceil(remaining / monthsLeft);

          return (
            <Card key={g.id}>
              <View style={[styles.rowBetween, { alignItems: 'flex-start', marginBottom: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Badge label={done ? 'Target Reached' : `Due ${formatDateShort(g.deadline)}`} tone={done ? 'safe' : 'neutral'} />
                  <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary, marginTop: 6 }}>
                    {g.name}
                  </Text>
                  {!!g.note && (
                    <Text style={{ fontSize: fs(12), color: colors.textMuted, marginTop: 2 }}>{g.note}</Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteGoal(g)}
                  accessibilityLabel={`Delete ${g.name}`}
                  style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Feather name="trash-2" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.goalBody,
                  { backgroundColor: colors.bgCanvas, borderColor: colors.border },
                ]}
              >
                <GoalRing pct={pct} colors={colors} idKey={g.id} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: fs(11), fontWeight: '700', color: colors.textMuted }}>SAVED SO FAR</Text>
                  <Text style={[TABULAR, { fontSize: fs(18), fontWeight: '800', color: colors.primary, marginTop: 2 }]}>
                    {formatMoney(g.saved)}
                  </Text>
                  <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary, marginTop: 2 }]}>
                    of {formatMoney(g.target)}
                  </Text>
                  <Text style={[TABULAR, { fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }]}>
                    {done ? 'Milestone achieved!' : `${formatMoney(remaining)} still needed`}
                  </Text>
                </View>
              </View>

              {!done && (
                <View
                  style={[
                    styles.rowBetween,
                    {
                      paddingVertical: 8,
                      paddingHorizontal: 11,
                      borderRadius: 9,
                      backgroundColor: colors.primarySoft,
                      borderWidth: 1,
                      borderColor: colors.primaryBorder,
                      marginBottom: 12,
                    },
                  ]}
                >
                  <Text style={{ fontSize: fs(12), color: colors.textSecondary }}>
                    Pace for {monthsLeft} mo left
                  </Text>
                  <Text style={[TABULAR, { fontSize: fs(12.5), fontWeight: '800', color: colors.primary }]}>
                    ~{formatMoney(perMonthNeeded)} / mo
                  </Text>
                </View>
              )}

              <PrimaryButton
                label="+ Add Contribution"
                onPress={() => {
                  setContribGoal(g);
                  setContribAmount('5000');
                  setContribWalletId(state.wallets[0]?.id || 'w-hbl');
                }}
              />
            </Card>
          );
        })}
      </ScreenScroll>

      {/* Contribution Modal */}
      <Modal visible={Boolean(contribGoal)} transparent animationType="fade" onRequestClose={() => setContribGoal(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 14 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>
                Fund Goal: {contribGoal?.name}
              </Text>
              <TouchableOpacity onPress={() => setContribGoal(null)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <InputField
              label="Contribution Amount"
              required
              prefix={state.user.currency}
              value={contribAmount}
              onChangeText={(t) => setContribAmount(t.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              inputStyle={TABULAR}
            />

            <Text style={{ fontSize: fs(12.5), fontWeight: '700', color: colors.textPrimary, marginBottom: 8 }}>
              Deduct From Wallet
            </Text>
            <View style={{ gap: 7, marginBottom: 16 }}>
              {state.wallets.map((w) => {
                const active = w.id === contribWalletId;
                return (
                  <TouchableOpacity
                    key={w.id}
                    onPress={() => setContribWalletId(w.id)}
                    style={[
                      styles.walletOpt,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.bgCanvas,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: fs(13), fontWeight: '700', color: active ? colors.primary : colors.textPrimary }}>
                      {w.name}
                    </Text>
                    <Text style={[TABULAR, { fontSize: fs(12), color: colors.textSecondary }]}>
                      {formatMoney(w.balance)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setContribGoal(null)} />
              <PrimaryButton label="Confirm" icon="check" onPress={confirmContribution} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* New Goal Modal */}
      <Modal visible={newModalOpen} transparent animationType="fade" onRequestClose={() => setNewModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
            <View style={[styles.rowBetween, { marginBottom: 14 }]}>
              <Text style={{ fontSize: fs(16), fontWeight: '800', color: colors.textPrimary }}>
                New Savings Goal
              </Text>
              <TouchableOpacity onPress={() => setNewModalOpen(false)} style={{ padding: 6 }}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            <InputField label="Goal Name" required value={ngName} onChangeText={setNgName} placeholder="e.g., Master's Tuition Fund" />
            <InputField label="Target Amount" required prefix={state.user.currency} value={ngTarget} onChangeText={(t) => setNgTarget(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
            <InputField label="Starting Saved" prefix={state.user.currency} value={ngSaved} onChangeText={(t) => setNgSaved(t.replace(/[^0-9]/g, ''))} keyboardType="numeric" inputStyle={TABULAR} />
            <InputField label="Target Date (YYYY-MM-DD)" value={ngDeadline} onChangeText={setNgDeadline} inputStyle={TABULAR} />
            <InputField label="Note" value={ngNote} onChangeText={setNgNote} placeholder="Why this matters..." />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton label="Cancel" variant="secondary" onPress={() => setNewModalOpen(false)} />
              <PrimaryButton label="Create Goal" icon="check" onPress={handleCreateGoal} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  addTopBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 12,
    borderRadius: 11,
    borderWidth: 1,
    marginBottom: 12,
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
  walletOpt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
});
