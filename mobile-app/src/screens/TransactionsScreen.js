import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useClearSpend, formatDateShort, getOffsetMonthKey } from '../store';
import {
  MobileHeader,
  ScreenScroll,
  Card,
  Badge,
  CategoryIcon,
  PrimaryButton,
  TABULAR,
} from '../components/UI';

export default function TransactionsScreen() {
  const {
    state,
    theme,
    currentRoute,
    navigate,
    formatMoney,
    getCategory,
    getWallet,
    deleteTransaction,
    restoreTransaction,
    showSnackbar,
  } = useClearSpend();
  const { colors, fs } = theme;
  const searchInputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  useEffect(() => {
    if (currentRoute.params?.autoFocusSearch && searchInputRef.current) {
      const timer = setTimeout(() => {
        searchInputRef.current && searchInputRef.current.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [currentRoute]);

  const curMonth = getOffsetMonthKey(0);
  const prevMonth = getOffsetMonthKey(-1);

  const items = state.transactions
    .filter((tx) => {
      if (periodFilter === 'current' && !(tx.date || '').startsWith(curMonth)) return false;
      if (periodFilter === 'previous' && !(tx.date || '').startsWith(prevMonth)) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (catFilter !== 'all' && tx.categoryId !== catFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const cat = getCategory(tx.categoryId);
        const wal = getWallet(tx.walletId);
        const hay = `${tx.title} ${tx.note} ${cat.name} ${wal.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'amount-desc') return Number(b.amount) - Number(a.amount);
      if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
      return b.date.localeCompare(a.date);
    });

  const totalInc = items.filter((i) => i.type === 'income').reduce((s, i) => s + Number(i.amount), 0);
  const totalExp = items.filter((i) => i.type === 'expense').reduce((s, i) => s + Number(i.amount), 0);
  const hasFilters =
    query.trim() !== '' || periodFilter !== 'all' || typeFilter !== 'all' || catFilter !== 'all';

  function handleDelete(tx) {
    const res = deleteTransaction(tx.id);
    if (!res || !res.removed) return;
    showSnackbar(`Deleted "${res.removed.title}".`, {
      actionLabel: 'Undo',
      onAction: () => {
        restoreTransaction(res.removed, res.index);
        showSnackbar(`Restored "${res.removed.title}".`);
      },
    });
  }

  function resetFilters() {
    setQuery('');
    setPeriodFilter('all');
    setTypeFilter('all');
    setCatFilter('all');
    setSortBy('date-desc');
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <MobileHeader
        title="Transactions"
        subtitle={`${items.length} matching entries`}
        rightAction={
          <TouchableOpacity
            onPress={() =>
              setSortBy((prev) =>
                prev === 'date-desc' ? 'amount-desc' : prev === 'amount-desc' ? 'date-asc' : 'date-desc'
              )
            }
            accessibilityRole="button"
            style={[styles.sortBtn, { backgroundColor: colors.bgCanvas, borderColor: colors.border }]}
          >
            <Feather name="arrow-down" size={14} color={colors.textPrimary} />
            <Text style={{ fontSize: fs(11.5), fontWeight: '700', color: colors.textPrimary }}>
              {sortBy === 'date-desc' ? 'Newest' : sortBy === 'amount-desc' ? 'Highest' : 'Oldest'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScreenScroll>
        {/* Dynamic Filtered Totals Strip */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>INCOME</Text>
            <Text style={[TABULAR, { fontSize: fs(14), fontWeight: '800', color: colors.primary, marginTop: 2 }]}>
              {formatMoney(totalInc)}
            </Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>EXPENSES</Text>
            <Text style={[TABULAR, { fontSize: fs(14), fontWeight: '800', color: colors.accent, marginTop: 2 }]}>
              {formatMoney(totalExp)}
            </Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: colors.bgSurface, borderColor: colors.border }]}>
            <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: colors.textMuted }}>NET</Text>
            <Text
              style={[
                TABULAR,
                {
                  fontSize: fs(14),
                  fontWeight: '800',
                  color: totalInc - totalExp >= 0 ? colors.primary : colors.danger,
                  marginTop: 2,
                },
              ]}
            >
              {formatMoney(totalInc - totalExp)}
            </Text>
          </View>
        </View>

        {/* Search Input */}
        <View style={[styles.searchBox, { backgroundColor: colors.bgSurface, borderColor: colors.borderStrong }]}>
          <Feather name="search" size={17} color={colors.textMuted} />
          <TextInput
            ref={searchInputRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Search merchant, category, wallet..."
            placeholderTextColor={colors.textMuted}
            style={{ flex: 1, minHeight: 44, fontSize: fs(14), color: colors.textPrimary, marginLeft: 8, outlineStyle: 'none' }}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              accessibilityLabel="Clear search"
              style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}
            >
              <Feather name="x" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Type Filter Segmented Pills */}
        <View style={[styles.segmented, { backgroundColor: colors.bgSubtle, borderColor: colors.border }]}>
          {[
            { key: 'all', label: 'All' },
            { key: 'expense', label: 'Expenses' },
            { key: 'income', label: 'Income' },
          ].map((tab) => {
            const active = typeFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setTypeFilter(tab.key)}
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

        {/* Period Filter Pills */}
        <View style={{ flexDirection: 'row', gap: 7, marginBottom: 10 }}>
          {[
            { key: 'all', label: 'All Dates' },
            { key: 'current', label: 'This Month' },
            { key: 'previous', label: 'Last Month' },
          ].map((p) => {
            const active = periodFilter === p.key;
            return (
              <TouchableOpacity
                key={p.key}
                onPress={() => setPeriodFilter(p.key)}
                style={[
                  styles.catPill,
                  {
                    flex: 1,
                    alignItems: 'center',
                    backgroundColor: active ? colors.primarySoft : colors.bgSurface,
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
                  {p.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Horizontal Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 7, paddingBottom: 12 }}
        >
          <TouchableOpacity
            onPress={() => setCatFilter('all')}
            style={[
              styles.catPill,
              {
                backgroundColor: catFilter === 'all' ? colors.primary : colors.bgSurface,
                borderColor: catFilter === 'all' ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={{
                fontSize: fs(12),
                fontWeight: '700',
                color: catFilter === 'all' ? colors.textOnPrimary : colors.textSecondary,
              }}
            >
              All Categories
            </Text>
          </TouchableOpacity>
          {state.categories.map((c) => {
            const active = catFilter === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => setCatFilter(c.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? colors.primary : colors.bgSurface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: fs(12),
                    fontWeight: '700',
                    color: active ? colors.textOnPrimary : colors.textSecondary,
                  }}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {hasFilters && (
          <TouchableOpacity onPress={resetFilters} style={{ alignSelf: 'flex-end', marginBottom: 8 }}>
            <Text style={{ fontSize: fs(12), fontWeight: '700', color: colors.accent }}>
              Reset Active Filters
            </Text>
          </TouchableOpacity>
        )}

        {/* Ledger Rows or Empty State */}
        {items.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.bgSubtle }]}>
              <Feather name="search" size={22} color={colors.textMuted} />
            </View>
            <Text style={{ fontSize: fs(15), fontWeight: '700', color: colors.textPrimary, marginTop: 10 }}>
              No matching transactions
            </Text>
            <Text style={{ fontSize: fs(12.5), color: colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: 16 }}>
              Try adjusting your search keywords or resetting filters.
            </Text>
            <PrimaryButton label="Reset All Filters" variant="secondary" onPress={resetFilters} />
          </Card>
        ) : (
          <Card style={{ paddingVertical: 4, paddingHorizontal: 14 }}>
            {items.map((tx, idx) => {
              const cat = getCategory(tx.categoryId);
              const wal = getWallet(tx.walletId);
              const isInc = tx.type === 'income';

              return (
                <View
                  key={tx.id}
                  style={[
                    styles.row,
                    idx < items.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => navigate('TransactionDetail', { txId: tx.id })}
                    activeOpacity={0.75}
                    style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                  >
                    <CategoryIcon icon={cat.icon} color={cat.color} size={38} />
                    <View style={{ flex: 1, marginLeft: 10, marginRight: 8 }}>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: fs(13.5), fontWeight: '600', color: colors.textPrimary }}
                      >
                        {tx.title}
                      </Text>
                      <Text numberOfLines={1} style={{ fontSize: fs(11.5), color: colors.textMuted, marginTop: 2 }}>
                        {cat.name} · {wal.name}
                      </Text>
                      <Text style={[TABULAR, { fontSize: fs(11), color: colors.textMuted, marginTop: 1 }]}>
                        {formatDateShort(tx.date)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', marginRight: 6 }}>
                      <Text
                        style={[
                          TABULAR,
                          {
                            fontSize: fs(13.5),
                            fontWeight: '700',
                            color: isInc ? colors.primary : colors.textPrimary,
                          },
                        ]}
                      >
                        {isInc ? '+' : '-'}
                        {formatMoney(tx.amount)}
                      </Text>
                      <Badge label={isInc ? 'In' : 'Out'} tone={isInc ? 'safe' : 'neutral'} style={{ marginTop: 4 }} />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDelete(tx)}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${tx.title}`}
                    style={styles.deleteBtn}
                  >
                    <Feather name="trash-2" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </Card>
        )}
      </ScreenScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  sortBtn: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  summaryBox: {
    flex: 1,
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  searchBox: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  segBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPill: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  deleteBtn: {
    width: 40,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
