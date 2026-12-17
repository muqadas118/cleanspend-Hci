import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTheme } from './theme';

const STORAGE_KEY = 'clearspend_mobile_ledger_v3';

function hashPassword(raw) {
  const str = String(raw || '');
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h) ^ str.charCodeAt(i);
  }
  return 'cs_' + (h >>> 0).toString(16);
}

export function relDate(dayOfMonth, monthOffset = 0) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dayOfMonth, maxDay));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getOffsetMonthKey(offset) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatDateShort(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function createSeedState() {
  return {
    accounts: [
      {
        name: 'Ayesha Khan',
        email: 'ayesha.khan@clearspend.pk',
        passwordHash: hashPassword('clearspend123'),
        currency: 'PKR',
        monthlyIncome: 155000,
        monthlyBudget: 95000,
        alertThreshold: 80,
      },
    ],
    user: {
      name: 'Ayesha Khan',
      email: 'ayesha.khan@clearspend.pk',
      currency: 'PKR',
      monthlyIncome: 155000,
      monthlyBudget: 95000,
      alertThreshold: 80,
      theme: 'light',
      highContrast: false,
      fontSize: 'normal',
      loggedIn: false,
    },
    wallets: [
      { id: 'w-hbl', name: 'HBL Current Account', type: 'Bank', balance: 164500, accent: '#1B7A54' },
      { id: 'w-meezan', name: 'Meezan Savings', type: 'Savings', balance: 92000, accent: '#2B8A8A' },
      { id: 'w-sadapay', name: 'SadaPay Digital', type: 'Digital', balance: 23400, accent: '#D99B26' },
      { id: 'w-cash', name: 'Cash Wallet', type: 'Cash', balance: 9600, accent: '#6E5D4F' },
    ],
    categories: [
      { id: 'groceries', name: 'Groceries & Dining', type: 'expense', icon: 'shopping-bag', color: '#1B7A54', budget: 22000 },
      { id: 'housing', name: 'Rent & Housing', type: 'expense', icon: 'home', color: '#6E5D4F', budget: 38000 },
      { id: 'transport', name: 'Transport & Fuel', type: 'expense', icon: 'navigation', color: '#D99B26', budget: 12000 },
      { id: 'utilities', name: 'Utilities & Wi-Fi', type: 'expense', icon: 'zap', color: '#2B8A8A', budget: 14000 },
      { id: 'health', name: 'Health & Pharmacy', type: 'expense', icon: 'heart', color: '#45B08C', budget: 6000 },
      { id: 'shopping', name: 'Shopping & Clothing', type: 'expense', icon: 'tag', color: '#65A34E', budget: 8000 },
      { id: 'education', name: 'Education & Books', type: 'expense', icon: 'book-open', color: '#4A6B69', budget: 5000 },
      { id: 'leisure', name: 'Leisure & Coffee', type: 'expense', icon: 'coffee', color: '#C2955B', budget: 5000 },
      { id: 'salary', name: 'Monthly Salary', type: 'income', icon: 'briefcase', color: '#1B7A54', budget: 0 },
      { id: 'freelance', name: 'Freelance Design', type: 'income', icon: 'monitor', color: '#2B8A8A', budget: 0 },
      { id: 'bonus', name: 'Bonus & Returns', type: 'income', icon: 'trending-up', color: '#65A34E', budget: 0 },
    ],
    transactions: [
      { id: 'tx-101', type: 'income', title: 'Monthly Salary — Studio Pulse', amount: 125000, categoryId: 'salary', walletId: 'w-hbl', date: relDate(1), note: 'Direct bank deposit' },
      { id: 'tx-102', type: 'expense', title: 'Monthly Apartment Rent', amount: 30000, categoryId: 'housing', walletId: 'w-hbl', date: relDate(2), note: 'Paid via IBFT transfer' },
      { id: 'tx-103', type: 'expense', title: 'Imtiaz Super Market Weekly Run', amount: 9400, categoryId: 'groceries', walletId: 'w-hbl', date: relDate(3), note: 'Pantry essentials & fresh produce' },
      { id: 'tx-104', type: 'expense', title: 'Nayatel Fiber Internet', amount: 4650, categoryId: 'utilities', walletId: 'w-sadapay', date: relDate(4), note: '50 Mbps home fiber plan' },
      { id: 'tx-105', type: 'expense', title: 'PSO Fuel Refill', amount: 4800, categoryId: 'transport', walletId: 'w-cash', date: relDate(5), note: 'Full tank commute fuel' },
      { id: 'tx-106', type: 'income', title: 'Freelance UI Usability Audit', amount: 30000, categoryId: 'freelance', walletId: 'w-sadapay', date: relDate(6), note: 'Client milestone payment' },
      { id: 'tx-107', type: 'expense', title: 'Khaadi Winter Kurta & Shawl', amount: 7200, categoryId: 'shopping', walletId: 'w-sadapay', date: relDate(6), note: 'Seasonal wardrobe update' },
      { id: 'tx-108', type: 'expense', title: 'Al-Fatah Groceries & Bakery', amount: 6150, categoryId: 'groceries', walletId: 'w-sadapay', date: relDate(7), note: 'Milk, fruits, bread & spices' },
      { id: 'tx-109', type: 'expense', title: 'IESCO Electricity Bill', amount: 5200, categoryId: 'utilities', walletId: 'w-hbl', date: relDate(8), note: 'Monthly electricity billing' },
      { id: 'tx-110', type: 'expense', title: 'D.Watson Pharmacy Vitamins', amount: 2350, categoryId: 'health', walletId: 'w-cash', date: relDate(8), note: 'Monthly prescription & supplements' },
      { id: 'tx-111', type: 'expense', title: 'Readings Bookstore — HCI Reference', amount: 2800, categoryId: 'education', walletId: 'w-sadapay', date: relDate(9), note: 'Design of Everyday Things paperback' },
      { id: 'tx-112', type: 'expense', title: 'Indrive Commute & Campus Rides', amount: 3450, categoryId: 'transport', walletId: 'w-cash', date: relDate(9), note: 'Weekly ride shares' },
      { id: 'tx-113', type: 'expense', title: 'Chai & Dinner at Monal', amount: 3550, categoryId: 'groceries', walletId: 'w-sadapay', date: relDate(10), note: 'Group project celebration dinner' },
      { id: 'tx-114', type: 'expense', title: 'Espresso Coffee & Study Session', amount: 1650, categoryId: 'leisure', walletId: 'w-cash', date: relDate(10), note: 'Latte and almond croissant' },
      { id: 'tx-091', type: 'income', title: 'Monthly Salary — Studio Pulse', amount: 125000, categoryId: 'salary', walletId: 'w-hbl', date: relDate(1, -1), note: 'Previous month salary' },
      { id: 'tx-092', type: 'expense', title: 'Monthly Apartment Rent', amount: 30000, categoryId: 'housing', walletId: 'w-hbl', date: relDate(2, -1), note: 'Previous month rent' },
      { id: 'tx-093', type: 'expense', title: 'Monthly Groceries Combined', amount: 18900, categoryId: 'groceries', walletId: 'w-hbl', date: relDate(12, -1), note: 'Supermarket runs' },
      { id: 'tx-094', type: 'expense', title: 'Electricity & Fiber Bills', amount: 10200, categoryId: 'utilities', walletId: 'w-hbl', date: relDate(14, -1), note: 'Utilities total' },
      { id: 'tx-095', type: 'expense', title: 'Fuel & Commutes', amount: 9600, categoryId: 'transport', walletId: 'w-cash', date: relDate(18, -1), note: 'Monthly transport' },
    ],
    goals: [
      { id: 'g-1', name: 'Emergency Safety Fund', target: 250000, saved: 165000, deadline: relDate(28, 4), note: '6 months essential living cushion' },
      { id: 'g-2', name: 'MacBook / Laptop Upgrade', target: 180000, saved: 98000, deadline: relDate(15, 3), note: 'For university & freelance projects' },
      { id: 'g-3', name: 'Hunza Autumn Trip', target: 75000, saved: 42000, deadline: relDate(10, 5), note: 'Travel, stay & gear savings' },
    ],
    bills: [
      { id: 'b-1', name: 'Apartment Rent', amount: 30000, categoryId: 'housing', walletId: 'w-hbl', dueDay: 2, paidMonth: currentMonthKey() },
      { id: 'b-2', name: 'Nayatel Fiber Wi-Fi', amount: 4650, categoryId: 'utilities', walletId: 'w-sadapay', dueDay: 4, paidMonth: currentMonthKey() },
      { id: 'b-3', name: 'Mobile Postpaid Plan', amount: 2400, categoryId: 'utilities', walletId: 'w-sadapay', dueDay: 15, paidMonth: '' },
      { id: 'b-4', name: 'Fitness Club Membership', amount: 5500, categoryId: 'health', walletId: 'w-hbl', dueDay: 18, paidMonth: '' },
      { id: 'b-5', name: 'Cloud & Design Tools', amount: 3200, categoryId: 'education', walletId: 'w-sadapay', dueDay: 24, paidMonth: '' },
    ],
  };
}

function loadInitialState() {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
  }
  return createSeedState();
}

const ClearSpendContext = createContext(null);

export function ClearSpendProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [hydrated, setHydrated] = useState(Platform.OS === 'web');
  const [navStack, setNavStack] = useState([{ name: 'Welcome', params: {} }]);
  const [snackbar, setSnackbar] = useState(null);
  const snackTimerRef = useRef(null);

  // Hydrate persistent state from AsyncStorage on native Android/iOS (and ensure accounts array exists)
  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
            parsed.accounts = createSeedState().accounts;
          }
          setState(parsed);
        } else if (active) {
          setState((prev) =>
            Array.isArray(prev.accounts) && prev.accounts.length > 0
              ? prev
              : { ...prev, accounts: createSeedState().accounts }
          );
        }
      } catch (e) {
      } finally {
        if (active) setHydrated(true);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Persist every update cleanly to AsyncStorage (Android/iOS/Web)
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
    }
  }, [state, hydrated]);

  const currentRoute = navStack[navStack.length - 1];
  const theme = getTheme(state.user);

  const navigate = useCallback((name, params = {}) => {
    setNavStack((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.name === name && JSON.stringify(last.params) === JSON.stringify(params)) {
        return prev;
      }
      return [...prev, { name, params }];
    });
  }, []);

  const resetTo = useCallback((name, params = {}) => {
    setNavStack([{ name, params }]);
  }, []);

  const goBack = useCallback(() => {
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const dismissSnackbar = useCallback(() => {
    if (snackTimerRef.current) clearTimeout(snackTimerRef.current);
    setSnackbar(null);
  }, []);

  const showSnackbar = useCallback((message, options = {}) => {
    if (snackTimerRef.current) clearTimeout(snackTimerRef.current);
    const id = Date.now();
    setSnackbar({
      id,
      message,
      actionLabel: options.actionLabel || null,
      onAction: options.onAction || null,
    });
    const duration = options.duration || (options.actionLabel ? 6500 : 3600);
    snackTimerRef.current = setTimeout(() => {
      setSnackbar((cur) => (cur && cur.id === id ? null : cur));
    }, duration);
  }, []);

  const formatMoney = useCallback(
    (amount, currencyOverride) => {
      const cur = currencyOverride || state.user.currency || 'PKR';
      const num = Math.round(Number(amount) || 0);
      const abs = Math.abs(num).toLocaleString('en-US');
      const sign = num < 0 ? '-' : '';
      if (cur === 'USD') return `${sign}$${abs}`;
      if (cur === 'EUR') return `${sign}€${abs}`;
      return `${sign}PKR ${abs}`;
    },
    [state.user.currency]
  );

  const getCategory = useCallback(
    (id) =>
      state.categories.find((c) => c.id === id) || {
        id: 'other',
        name: 'General',
        type: 'expense',
        icon: 'list',
        color: '#524E49',
        budget: 0,
      },
    [state.categories]
  );

  const getWallet = useCallback(
    (id) =>
      state.wallets.find((w) => w.id === id) || {
        id: 'w-default',
        name: 'Main Wallet',
        type: 'Bank',
        balance: 0,
      },
    [state.wallets]
  );

  const getTotalBalance = useCallback(
    () => state.wallets.reduce((sum, w) => sum + Number(w.balance || 0), 0),
    [state.wallets]
  );

  const getMonthTransactions = useCallback(
    (mk) => {
      const target = mk || currentMonthKey();
      return state.transactions.filter((tx) => (tx.date || '').startsWith(target));
    },
    [state.transactions]
  );

  const getMonthSummary = useCallback(
    (mk) => {
      const txs = getMonthTransactions(mk);
      const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
      const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
      const budget = Number(state.user.monthlyBudget) || 1;
      const budgetPct = Math.round((expense / budget) * 100);
      const remaining = budget - expense;
      const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
      return { income, expense, net: income - expense, budget, budgetPct, remaining, savingsRate };
    },
    [getMonthTransactions, state.user.monthlyBudget]
  );

  const getCategorySpending = useCallback(
    (categoryId, mk) =>
      getMonthTransactions(mk)
        .filter((t) => t.type === 'expense' && t.categoryId === categoryId)
        .reduce((s, t) => s + Number(t.amount), 0),
    [getMonthTransactions]
  );

  const getBudgetWarnings = useCallback(
    (mk) => {
      const threshold = Number(state.user.alertThreshold) || 80;
      return state.categories
        .filter((c) => c.type === 'expense' && c.budget > 0)
        .map((cat) => {
          const spent = getCategorySpending(cat.id, mk);
          const pct = Math.round((spent / cat.budget) * 100);
          return { category: cat, spent, budget: cat.budget, pct, exceeded: pct >= 100 };
        })
        .filter((w) => w.pct >= threshold)
        .sort((a, b) => b.pct - a.pct);
    },
    [state.categories, state.user.alertThreshold, getCategorySpending]
  );

  const updateUser = useCallback((patch) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, ...patch } }));
  }, []);

  const registerAccount = useCallback(
    (payload) => {
      const emailNorm = String(payload.email || '').trim().toLowerCase();
      const accounts = Array.isArray(state.accounts) ? state.accounts : createSeedState().accounts;
      if (accounts.some((a) => a.email.toLowerCase() === emailNorm)) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }
      const account = {
        name: String(payload.name || '').trim(),
        email: emailNorm,
        passwordHash: hashPassword(payload.password),
        currency: payload.currency || 'PKR',
        monthlyIncome: Math.round(Number(payload.monthlyIncome) || 150000),
        monthlyBudget: Math.round(Number(payload.monthlyBudget) || 95000),
        alertThreshold: Number(payload.alertThreshold) || 80,
      };
      setState((prev) => {
        const list = Array.isArray(prev.accounts) ? prev.accounts : createSeedState().accounts;
        return {
          ...prev,
          accounts: [...list, account],
          user: {
            ...prev.user,
            name: account.name,
            email: account.email,
            currency: account.currency,
            monthlyIncome: account.monthlyIncome,
            monthlyBudget: account.monthlyBudget,
            alertThreshold: account.alertThreshold,
            loggedIn: true,
          },
        };
      });
      return { ok: true, account };
    },
    [state.accounts]
  );

  const authenticate = useCallback(
    (email, password) => {
      const emailNorm = String(email || '').trim().toLowerCase();
      const accounts = Array.isArray(state.accounts) && state.accounts.length > 0
        ? state.accounts
        : createSeedState().accounts;
      const acc = accounts.find((a) => a.email.toLowerCase() === emailNorm);
      if (!acc) {
        return {
          ok: false,
          error: 'No saved account found for this email. Create an account or use the Demo Account.',
        };
      }
      if (acc.passwordHash !== hashPassword(password)) {
        return {
          ok: false,
          error: 'Incorrect password. Try again or tap Demo Account (demo pass: clearspend123).',
        };
      }
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name: acc.name,
          email: acc.email,
          currency: acc.currency || prev.user.currency,
          monthlyIncome: acc.monthlyIncome || prev.user.monthlyIncome,
          monthlyBudget: acc.monthlyBudget || prev.user.monthlyBudget,
          alertThreshold: acc.alertThreshold || prev.user.alertThreshold,
          loggedIn: true,
        },
      }));
      return { ok: true, account: acc };
    },
    [state.accounts]
  );

  const addTransaction = useCallback((payload) => {
    const amount = Math.round(Number(payload.amount));
    const tx = {
      id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type: payload.type === 'income' ? 'income' : 'expense',
      title: String(payload.title || '').trim(),
      amount,
      categoryId: payload.categoryId,
      walletId: payload.walletId,
      date: payload.date || relDate(new Date().getDate()),
      note: String(payload.note || '').trim(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
      wallets: prev.wallets.map((w) =>
        w.id === tx.walletId
          ? { ...w, balance: Number(w.balance) + (tx.type === 'income' ? amount : -amount) }
          : w
      ),
    }));
    return tx;
  }, []);

  const updateTransaction = useCallback((id, updates) => {
    setState((prev) => {
      const existing = prev.transactions.find((t) => t.id === id);
      if (!existing) return prev;

      const nextTx = {
        ...existing,
        ...updates,
        amount: Math.round(Number(updates.amount !== undefined ? updates.amount : existing.amount)),
      };

      const wallets = prev.wallets.map((w) => {
        let bal = Number(w.balance);
        if (w.id === existing.walletId) {
          bal += existing.type === 'income' ? -Number(existing.amount) : Number(existing.amount);
        }
        if (w.id === nextTx.walletId) {
          bal += nextTx.type === 'income' ? nextTx.amount : -nextTx.amount;
        }
        return { ...w, balance: bal };
      });

      return {
        ...prev,
        wallets,
        transactions: prev.transactions.map((t) => (t.id === id ? nextTx : t)),
      };
    });
  }, []);

  const deleteTransaction = useCallback((id) => {
    let removed = null;
    let removedIndex = -1;
    setState((prev) => {
      removedIndex = prev.transactions.findIndex((t) => t.id === id);
      if (removedIndex === -1) return prev;
      removed = prev.transactions[removedIndex];
      const nextTxs = prev.transactions.filter((t) => t.id !== id);
      const nextWallets = prev.wallets.map((w) =>
        w.id === removed.walletId
          ? {
              ...w,
              balance:
                Number(w.balance) +
                (removed.type === 'income' ? -Number(removed.amount) : Number(removed.amount)),
            }
          : w
      );
      return { ...prev, transactions: nextTxs, wallets: nextWallets };
    });
    return { removed, index: removedIndex };
  }, []);

  const restoreTransaction = useCallback((removed, index = 0) => {
    if (!removed) return;
    setState((prev) => {
      const nextTxs = [...prev.transactions];
      const safeIdx = Math.min(Math.max(0, index), nextTxs.length);
      nextTxs.splice(safeIdx, 0, removed);
      const nextWallets = prev.wallets.map((w) =>
        w.id === removed.walletId
          ? {
              ...w,
              balance:
                Number(w.balance) +
                (removed.type === 'income' ? Number(removed.amount) : -Number(removed.amount)),
            }
          : w
      );
      return { ...prev, transactions: nextTxs, wallets: nextWallets };
    });
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    fresh.user.loggedIn = true;
    setState(fresh);
  }, []);

  const value = {
    state,
    setState,
    theme,
    currentRoute,
    canGoBack: navStack.length > 1,
    navigate,
    resetTo,
    goBack,
    snackbar,
    showSnackbar,
    dismissSnackbar,
    formatMoney,
    getCategory,
    getWallet,
    getTotalBalance,
    getMonthTransactions,
    getMonthSummary,
    getCategorySpending,
    getBudgetWarnings,
    updateUser,
    registerAccount,
    authenticate,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
    resetDemo,
  };

  return <ClearSpendContext.Provider value={value}>{children}</ClearSpendContext.Provider>;
}

export function useClearSpend() {
  const ctx = useContext(ClearSpendContext);
  if (!ctx) throw new Error('useClearSpend must be used inside ClearSpendProvider');
  return ctx;
}
