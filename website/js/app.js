/* ==========================================================================
   ClearSpend — Shared State Store, Icon Library & UI Helpers
   Offline-first localStorage engine (syncs seamlessly across all 12 pages)
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'clearspend_ledger_v4';

  // Build YYYY-MM-DD relative to current month so demo data is always fresh
  function relDate(dayOfMonth, monthOffset = 0) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(dayOfMonth, maxDay));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function currentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  // Crisp minimalist 1.75px stroke SVG icons (no emoji clutter)
  const ICONS = {
    logo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V6a2 2 0 0 1 2-2h11a3 3 0 0 1 3 3v12.5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19.5Z"/><path d="M8 9h8"/><path d="M8 13h5"/><path d="M15.5 15.5 17 17l2.5-3"/></svg>`,
    dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
    plusCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></svg>`,
    sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="18" r="2" fill="currentColor"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15v2"/><path d="M11 11v6"/><path d="M15 7v10"/><path d="M19 12v5"/></svg>`,
    target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M16 12h5"/><circle cx="16.5" cy="12" r="1" fill="currentColor"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
    arrowDownLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17"/><path d="M17 17H7V7"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
    // Category Icons
    groceries: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    housing: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/></svg>`,
    transport: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-5l2-5h14l2 5v5h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="17.5" r="2.5"/></svg>`,
    utilities: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>`,
    health: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    shopping: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><path d="M7 7h.01"/></svg>`,
    education: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
    leisure: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2"/><path d="M10 2v2"/><path d="M14 2v2"/></svg>`,
    salary: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01"/><path d="M18 12h.01"/></svg>`,
    freelance: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    bonus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    transfer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/></svg>`,
    contrast: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor"/></svg>`,
    help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`
  };

  function hashPassword(raw) {
    // Lightweight deterministic client-side hash for offline localStorage auth
    const str = String(raw || '');
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) ^ str.charCodeAt(i);
    }
    return 'cs_' + (h >>> 0).toString(16);
  }

  function createSeedState() {
    return {
      accounts: [
        {
          name: 'Ayesha Khan',
          email: 'ayesha.khan@clearspend.pk',
          passwordHash: hashPassword('clearspend123'),
          currency: 'PKR',
          monthlyIncome: 155000,
          monthlyBudget: 95000,
          alertThreshold: 80
        }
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
        loggedIn: true
      },
      wallets: [
        { id: 'w-hbl', name: 'HBL Current Account', type: 'Bank', balance: 164500, accent: '#1B7A54' },
        { id: 'w-meezan', name: 'Meezan Savings', type: 'Savings', balance: 92000, accent: '#2B8A8A' },
        { id: 'w-sadapay', name: 'SadaPay Digital', type: 'Digital', balance: 23400, accent: '#D99B26' },
        { id: 'w-cash', name: 'Cash Wallet', type: 'Cash', balance: 9600, accent: '#6E5D4F' }
      ],
      categories: [
        { id: 'groceries', name: 'Groceries & Dining', type: 'expense', icon: 'groceries', color: '#1B7A54', budget: 22000 },
        { id: 'housing', name: 'Rent & Housing', type: 'expense', icon: 'housing', color: '#6E5D4F', budget: 38000 },
        { id: 'transport', name: 'Transport & Fuel', type: 'expense', icon: 'transport', color: '#D99B26', budget: 12000 },
        { id: 'utilities', name: 'Utilities & Wi-Fi', type: 'expense', icon: 'utilities', color: '#2B8A8A', budget: 14000 },
        { id: 'health', name: 'Health & Pharmacy', type: 'expense', icon: 'health', color: '#45B08C', budget: 6000 },
        { id: 'shopping', name: 'Shopping & Clothing', type: 'expense', icon: 'shopping', color: '#65A34E', budget: 8000 },
        { id: 'education', name: 'Education & Books', type: 'expense', icon: 'education', color: '#4A6B69', budget: 5000 },
        { id: 'leisure', name: 'Leisure & Coffee', type: 'expense', icon: 'leisure', color: '#C2955B', budget: 5000 },
        { id: 'salary', name: 'Monthly Salary', type: 'income', icon: 'salary', color: '#1B7A54', budget: 0 },
        { id: 'freelance', name: 'Freelance Design', type: 'income', icon: 'freelance', color: '#2B8A8A', budget: 0 },
        { id: 'bonus', name: 'Bonus & Returns', type: 'income', icon: 'bonus', color: '#65A34E', budget: 0 }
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
        // Previous month history for trends
        { id: 'tx-091', type: 'income', title: 'Monthly Salary — Studio Pulse', amount: 125000, categoryId: 'salary', walletId: 'w-hbl', date: relDate(1, -1), note: 'Previous month salary' },
        { id: 'tx-092', type: 'expense', title: 'Monthly Apartment Rent', amount: 30000, categoryId: 'housing', walletId: 'w-hbl', date: relDate(2, -1), note: 'Previous month rent' },
        { id: 'tx-093', type: 'expense', title: 'Monthly Groceries Combined', amount: 18900, categoryId: 'groceries', walletId: 'w-hbl', date: relDate(12, -1), note: 'Supermarket runs' },
        { id: 'tx-094', type: 'expense', title: 'Electricity & Fiber Bills', amount: 10200, categoryId: 'utilities', walletId: 'w-hbl', date: relDate(14, -1), note: 'Utilities total' },
        { id: 'tx-095', type: 'expense', title: 'Fuel & Commutes', amount: 9600, categoryId: 'transport', walletId: 'w-cash', date: relDate(18, -1), note: 'Monthly transport' }
      ],
      goals: [
        { id: 'g-1', name: 'Emergency Safety Fund', target: 250000, saved: 165000, deadline: relDate(28, 4), note: '6 months essential living cushion' },
        { id: 'g-2', name: 'MacBook / Laptop Upgrade', target: 180000, saved: 98000, deadline: relDate(15, 3), note: 'For university & freelance projects' },
        { id: 'g-3', name: 'Hunza Autumn Trip', target: 75000, saved: 42000, deadline: relDate(10, 5), note: 'Travel, stay & gear savings' }
      ],
      bills: [
        { id: 'b-1', name: 'Apartment Rent', amount: 30000, categoryId: 'housing', walletId: 'w-hbl', dueDay: 2, paidMonth: currentMonthKey() },
        { id: 'b-2', name: 'Nayatel Fiber Wi-Fi', amount: 4650, categoryId: 'utilities', walletId: 'w-sadapay', dueDay: 4, paidMonth: currentMonthKey() },
        { id: 'b-3', name: 'Mobile Postpaid Plan', amount: 2400, categoryId: 'utilities', walletId: 'w-sadapay', dueDay: 15, paidMonth: '' },
        { id: 'b-4', name: 'Fitness Club Membership', amount: 5500, categoryId: 'health', walletId: 'w-hbl', dueDay: 18, paidMonth: '' },
        { id: 'b-5', name: 'Cloud & Design Tools', amount: 3200, categoryId: 'education', walletId: 'w-sadapay', dueDay: 24, paidMonth: '' }
      ]
    };
  }

  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
        parsed.accounts = createSeedState().accounts;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (e) {
      return createSeedState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Unable to persist state to localStorage:', e);
    }
  }

  function resetDemo() {
    const seed = createSeedState();
    saveState(seed);
    applyPreferences(seed);
    return seed;
  }

  function applyPreferences(state) {
    const s = state || getState();
    const root = document.documentElement;
    if (s.user.theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (s.user.highContrast) {
      root.setAttribute('data-contrast', 'high');
    } else {
      root.removeAttribute('data-contrast');
    }
    if (s.user.fontSize === 'large') {
      root.setAttribute('data-fontsize', 'large');
    } else {
      root.removeAttribute('data-fontsize');
    }
  }

  function formatMoney(amount, currencyOverride) {
    const state = getState();
    const cur = currencyOverride || state.user.currency || 'PKR';
    const num = Math.round(Number(amount) || 0);
    const abs = Math.abs(num).toLocaleString('en-US');
    const sign = num < 0 ? '-' : '';
    if (cur === 'USD') return `${sign}$${abs}`;
    if (cur === 'EUR') return `${sign}€${abs}`;
    return `${sign}PKR ${abs}`;
  }

  function formatDateShort(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategory(state, id) {
    return state.categories.find(c => c.id === id) || {
      id: 'other', name: 'General', type: 'expense', icon: 'list', color: '#524E49', budget: 0
    };
  }

  function getWallet(state, id) {
    return state.wallets.find(w => w.id === id) || {
      id: 'w-default', name: 'Main Wallet', type: 'Bank', balance: 0
    };
  }

  function getTotalBalance(state) {
    return state.wallets.reduce((sum, w) => sum + Number(w.balance || 0), 0);
  }

  function getMonthTransactions(state, monthKey) {
    const mk = monthKey || currentMonthKey();
    return state.transactions.filter(tx => (tx.date || '').startsWith(mk));
  }

  function getMonthSummary(state, monthKey) {
    const txs = getMonthTransactions(state, monthKey);
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const budget = Number(state.user.monthlyBudget) || 1;
    const budgetPct = Math.round((expense / budget) * 100);
    const remaining = budget - expense;
    const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
    return { income, expense, net: income - expense, budget, budgetPct, remaining, savingsRate };
  }

  function getCategorySpending(state, categoryId, monthKey) {
    return getMonthTransactions(state, monthKey)
      .filter(t => t.type === 'expense' && t.categoryId === categoryId)
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  function getBudgetWarnings(state, monthKey) {
    const threshold = Number(state.user.alertThreshold) || 80;
    const warnings = [];
    state.categories
      .filter(c => c.type === 'expense' && c.budget > 0)
      .forEach(cat => {
        const spent = getCategorySpending(state, cat.id, monthKey);
        const pct = Math.round((spent / cat.budget) * 100);
        if (pct >= threshold) {
          warnings.push({ category: cat, spent, budget: cat.budget, pct, exceeded: pct >= 100 });
        }
      });
    return warnings.sort((a, b) => b.pct - a.pct);
  }

  function addTransaction(payload) {
    const state = getState();
    const amount = Math.round(Number(payload.amount));
    const tx = {
      id: 'tx-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      type: payload.type === 'income' ? 'income' : 'expense',
      title: String(payload.title || '').trim(),
      amount: amount,
      categoryId: payload.categoryId,
      walletId: payload.walletId,
      date: payload.date || relDate(new Date().getDate()),
      note: String(payload.note || '').trim()
    };
    state.transactions.unshift(tx);

    const wallet = state.wallets.find(w => w.id === tx.walletId);
    if (wallet) {
      wallet.balance = Number(wallet.balance) + (tx.type === 'income' ? amount : -amount);
    }
    saveState(state);
    return tx;
  }

  function updateTransaction(id, updates) {
    const state = getState();
    const idx = state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const prev = state.transactions[idx];
    // Reverse previous wallet impact
    const prevWallet = state.wallets.find(w => w.id === prev.walletId);
    if (prevWallet) {
      prevWallet.balance += prev.type === 'income' ? -Number(prev.amount) : Number(prev.amount);
    }

    const updated = {
      ...prev,
      ...updates,
      amount: Math.round(Number(updates.amount !== undefined ? updates.amount : prev.amount))
    };
    state.transactions[idx] = updated;

    // Apply new wallet impact
    const nextWallet = state.wallets.find(w => w.id === updated.walletId);
    if (nextWallet) {
      nextWallet.balance += updated.type === 'income' ? updated.amount : -updated.amount;
    }

    saveState(state);
    return updated;
  }

  function deleteTransaction(id) {
    const state = getState();
    const idx = state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const [removed] = state.transactions.splice(idx, 1);
    const wallet = state.wallets.find(w => w.id === removed.walletId);
    if (wallet) {
      wallet.balance += removed.type === 'income' ? -Number(removed.amount) : Number(removed.amount);
    }
    saveState(state);
    return { removed, index: idx };
  }

  function restoreTransaction(removed, index) {
    const state = getState();
    const safeIdx = Math.min(Math.max(0, index), state.transactions.length);
    state.transactions.splice(safeIdx, 0, removed);
    const wallet = state.wallets.find(w => w.id === removed.walletId);
    if (wallet) {
      wallet.balance += removed.type === 'income' ? Number(removed.amount) : -Number(removed.amount);
    }
    saveState(state);
  }

  // Accessible Live-Region Toast with Optional Undo Action
  function ensureToastRegion() {
    let region = document.getElementById('clearspend-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'clearspend-toast-region';
      region.className = 'toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    return region;
  }

  function showToast(message, options = {}) {
    const region = ensureToastRegion();
    const toast = document.createElement('div');
    toast.className = 'toast';

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    if (options.actionLabel && typeof options.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = options.actionLabel;
      btn.addEventListener('click', () => {
        options.onAction();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    region.appendChild(toast);
    const duration = options.duration || (options.actionLabel ? 6500 : 3800);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, duration);
  }

  // Check if a flash toast was queued across page navigation
  function consumeFlashToast() {
    try {
      const msg = sessionStorage.getItem('clearspend_flash_toast');
      if (msg) {
        sessionStorage.removeItem('clearspend_flash_toast');
        showToast(msg);
      }
    } catch (e) {}
  }

  function queueFlashToast(msg) {
    try {
      sessionStorage.setItem('clearspend_flash_toast', msg);
    } catch (e) {}
  }

  // Render consistent Left Sidebar + Mobile Topbar across workspace pages
  function renderAppShell(activeKey) {
    const state = getState();
    applyPreferences(state);

    const warningsCount = getBudgetWarnings(state).length;
    const unpaidBillsCount = state.bills.filter(b => b.paidMonth !== currentMonthKey()).length;

    const initials = (state.user.name || 'AK')
      .split(' ')
      .map(p => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const navCore = [
      { key: 'dashboard', href: 'dashboard.html', label: 'Overview', icon: 'dashboard' },
      { key: 'add-expense', href: 'add-expense.html', label: 'Add Transaction', icon: 'plusCircle' },
      { key: 'transactions', href: 'transactions.html', label: 'Transactions', icon: 'list' }
    ];

    const navPlan = [
      { key: 'budget', href: 'budget.html', label: 'Monthly Budget', icon: 'sliders', pill: warningsCount > 0 ? String(warningsCount) : '' },
      { key: 'analytics', href: 'analytics.html', label: 'Analytics & Reports', icon: 'chart' },
      { key: 'goals', href: 'goals.html', label: 'Savings Goals', icon: 'target' },
      { key: 'bills', href: 'bills.html', label: 'Recurring Bills', icon: 'calendar', pill: unpaidBillsCount > 0 ? String(unpaidBillsCount) : '' }
    ];

    const navManage = [
      { key: 'wallets', href: 'wallets.html', label: 'Wallets & Accounts', icon: 'wallet' },
      { key: 'settings', href: 'settings.html', label: 'Settings', icon: 'settings' }
    ];

    const renderGroup = items => items.map(item => `
      <a class="nav-item ${item.key === activeKey ? 'active' : ''}" href="${item.href}" ${item.key === activeKey ? 'aria-current="page"' : ''}>
        ${ICONS[item.icon]}
        <span>${item.label}</span>
        ${item.pill ? `<span class="nav-pill tabular">${item.pill}</span>` : ''}
      </a>
    `).join('');

    const sidebarTarget = document.getElementById('app-sidebar-mount');
    if (sidebarTarget) {
      sidebarTarget.innerHTML = `
        <div class="mobile-topbar">
          <a href="dashboard.html" style="display:flex;align-items:center;gap:9px;color:var(--text-primary);">
            <span class="brand-mark" style="width:30px;height:30px;">${ICONS.logo}</span>
            <span class="brand-name" style="font-size:1.1rem;">ClearSpend</span>
          </a>
          <button type="button" class="btn btn-secondary btn-icon" id="mobile-menu-toggle" aria-label="Toggle navigation menu">
            ${ICONS.menu}
          </button>
        </div>
        <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
        <aside class="sidebar" id="app-sidebar" aria-label="Primary Navigation">
          <a href="index.html" class="sidebar-brand" title="Return to ClearSpend Welcome Page">
            <span class="brand-mark">${ICONS.logo}</span>
            <div>
              <span class="brand-name">ClearSpend</span>
              <span class="brand-tag">Personal Finance · ${escapeHtml(state.user.currency)}</span>
            </div>
          </a>

          <nav class="sidebar-nav">
            <div class="nav-section-label">Daily Ledger</div>
            ${renderGroup(navCore)}
            <div class="nav-section-label" style="margin-top:10px;">Planning</div>
            ${renderGroup(navPlan)}
            <div class="nav-section-label" style="margin-top:10px;">Account</div>
            ${renderGroup(navManage)}
          </nav>

          <div class="sidebar-footer">
            <button type="button" class="nav-item" id="open-help-modal-btn" style="width:100%;background:transparent;border:none;cursor:pointer;margin-bottom:10px;text-align:left;" aria-label="Open keyboard shortcuts and help">
              ${ICONS.help}
              <span>Help &amp; Shortcuts</span>
              <kbd class="kbd-hint" style="margin-left:auto;">?</kbd>
            </button>
            <div class="user-chip">
              <div class="user-avatar" aria-hidden="true">${escapeHtml(initials)}</div>
              <div class="user-meta">
                <div class="user-meta-name">${escapeHtml(state.user.name)}</div>
                <div class="user-meta-sub">${escapeHtml(state.user.email)}</div>
              </div>
              <a href="login.html" class="btn btn-ghost btn-icon" title="Sign out" aria-label="Sign out">
                ${ICONS.logout}
              </a>
            </div>
          </div>
        </aside>
      `;

      const toggleBtn = document.getElementById('mobile-menu-toggle');
      const sidebar = document.getElementById('app-sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (toggleBtn && sidebar && backdrop) {
        const closeNav = () => {
          sidebar.classList.remove('open');
          backdrop.classList.remove('open');
        };
        toggleBtn.addEventListener('click', () => {
          sidebar.classList.toggle('open');
          backdrop.classList.toggle('open');
        });
        backdrop.addEventListener('click', closeNav);
      }

      mountHelpModal();
      const helpBtn = document.getElementById('open-help-modal-btn');
      if (helpBtn) {
        helpBtn.addEventListener('click', () => toggleHelpModal(true));
      }
      bindGlobalShortcuts();
    }

    consumeFlashToast();
  }

  function mountHelpModal() {
    if (document.getElementById('clearspend-help-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'clearspend-help-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'cs-help-title');
    modal.innerHTML = `
      <div class="modal-panel">
        <div class="modal-header">
          <h3 id="cs-help-title">Quick Help &amp; Keyboard Shortcuts</h3>
          <button type="button" class="btn btn-ghost btn-icon" id="close-cs-help" aria-label="Close help modal">${ICONS.close}</button>
        </div>
        <div class="modal-body">
          <div class="eyebrow" style="margin-bottom:10px;">Keyboard Efficiency</div>
          <div class="shortcut-list" style="margin-bottom:20px;">
            <div class="shortcut-row">
              <span>Record a new expense or income</span>
              <kbd class="kbd-hint">N</kbd>
            </div>
            <div class="shortcut-row">
              <span>Search transactions ledger</span>
              <kbd class="kbd-hint">/</kbd>
            </div>
            <div class="shortcut-row">
              <span>Open or close this Help guide</span>
              <kbd class="kbd-hint">?</kbd>
            </div>
            <div class="shortcut-row">
              <span>Close any open dialog or drawer</span>
              <kbd class="kbd-hint">Esc</kbd>
            </div>
          </div>

          <div class="eyebrow" style="margin-bottom:8px;">Quick Tips</div>
          <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--text-secondary);line-height:1.65;">
            <li><strong>Budget Preview:</strong> On <em>Add Transaction</em>, check the live budget bar on the right before hitting Save.</li>
            <li><strong>Instant Undo:</strong> Deleted an entry or paid a bill by mistake? Tap <strong>Undo</strong> on the popup right away.</li>
            <li><strong>Display Options:</strong> Visit <em>Settings</em> anytime for Dark Mode, High-Contrast view, or Larger Text.</li>
          </ul>
        </div>
        <div class="modal-footer">
          <a href="settings.html" class="btn btn-secondary btn-sm">Accessibility Settings</a>
          <button type="button" class="btn btn-primary btn-sm" id="done-cs-help">Got It</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('close-cs-help').addEventListener('click', () => toggleHelpModal(false));
    document.getElementById('done-cs-help').addEventListener('click', () => toggleHelpModal(false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) toggleHelpModal(false);
    });
  }

  function toggleHelpModal(forceState) {
    const modal = document.getElementById('clearspend-help-modal');
    if (!modal) return;
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !modal.classList.contains('open');
    modal.classList.toggle('open', shouldOpen);
    if (shouldOpen) {
      const btn = document.getElementById('done-cs-help');
      if (btn) btn.focus();
    }
  }

  let shortcutsBound = false;
  function bindGlobalShortcuts() {
    if (shortcutsBound) return;
    shortcutsBound = true;

    document.addEventListener('keydown', (e) => {
      // Escape always closes open modals or mobile sidebar drawer
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
        const sidebar = document.getElementById('app-sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        if (sidebar) sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        return;
      }

      // Do not hijack typing inside inputs, selects, or textareas
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '?') {
        e.preventDefault();
        toggleHelpModal();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        const amtInput = document.getElementById('tx-amount');
        if (amtInput) {
          amtInput.focus();
        } else {
          window.location.href = 'add-expense.html';
        }
      } else if (e.key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('filter-search');
        if (searchInput) {
          requestAnimationFrame(() => {
            searchInput.focus();
            searchInput.select();
          });
        } else {
          window.location.href = 'transactions.html?focus=search';
        }
      }
    });
  }

  // Refined Custom Editorial SVG Donut Chart (soft inner ring + crisp breathing gaps)
  function renderDonutSVG(segments, totalLabel, totalValue) {
    const size = 176;
    const stroke = 20;
    const radius = (size - stroke - 8) / 2;
    const innerRingR = radius - stroke / 2 - 7;
    const circumference = 2 * Math.PI * radius;
    const total = segments.reduce((s, seg) => s + seg.value, 0);

    let offset = 0;
    const arcs = total > 0 ? segments.map(seg => {
      const frac = seg.value / total;
      const gap = segments.length > 1 ? 3.2 : 0;
      const dash = Math.max(frac * circumference - gap, 1.5);
      const circle = `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${escapeHtml(seg.label)}: ${formatMoney(seg.value)}</title></circle>`;
      offset += frac * circumference;
      return circle;
    }).join('') : `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--bg-subtle)" stroke-width="${stroke}" />`;

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Monthly spending breakdown donut chart">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#EBF1EC" stroke-width="${stroke}" />
        ${arcs}
        <circle cx="${size / 2}" cy="${size / 2}" r="${innerRingR.toFixed(1)}" fill="none" stroke="var(--border)" stroke-width="1" stroke-dasharray="2.5 3.5" opacity="0.85" />
        <text x="50%" y="45%" text-anchor="middle" fill="var(--text-muted)" font-size="9.5" font-weight="700" letter-spacing="0.08em">${escapeHtml(totalLabel).toUpperCase()}</text>
        <text x="50%" y="59%" text-anchor="middle" fill="var(--text-primary)" font-size="14" font-weight="800" class="tabular">${escapeHtml(totalValue)}</text>
      </svg>
    `;
  }

  function registerAccount(payload) {
    const state = getState();
    const emailNorm = String(payload.email || '').trim().toLowerCase();
    const exists = state.accounts.some(a => a.email.toLowerCase() === emailNorm);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
    }
    const account = {
      name: String(payload.name || '').trim(),
      email: emailNorm,
      passwordHash: hashPassword(payload.password),
      currency: payload.currency || 'PKR',
      monthlyIncome: Math.round(Number(payload.monthlyIncome) || 150000),
      monthlyBudget: Math.round(Number(payload.monthlyBudget) || 95000),
      alertThreshold: Number(payload.alertThreshold) || 80
    };
    state.accounts.push(account);
    state.user = {
      ...state.user,
      name: account.name,
      email: account.email,
      currency: account.currency,
      monthlyIncome: account.monthlyIncome,
      monthlyBudget: account.monthlyBudget,
      alertThreshold: account.alertThreshold,
      loggedIn: true
    };
    saveState(state);
    return { ok: true, account };
  }

  function authenticate(email, password) {
    const state = getState();
    const emailNorm = String(email || '').trim().toLowerCase();
    const acc = state.accounts.find(a => a.email.toLowerCase() === emailNorm);
    if (!acc) {
      return { ok: false, error: 'No local account found for that email. Sign up first or use the Demo Account.' };
    }
    if (acc.passwordHash !== hashPassword(password)) {
      return { ok: false, error: 'Incorrect password. Please try again or use the Demo Account.' };
    }
    state.user = {
      ...state.user,
      name: acc.name,
      email: acc.email,
      currency: acc.currency || state.user.currency,
      monthlyIncome: acc.monthlyIncome || state.user.monthlyIncome,
      monthlyBudget: acc.monthlyBudget || state.user.monthlyBudget,
      alertThreshold: acc.alertThreshold || state.user.alertThreshold,
      loggedIn: true
    };
    saveState(state);
    return { ok: true, account: acc };
  }

  // Auto-apply saved user theme preferences immediately
  applyPreferences();

  global.ClearSpend = {
    ICONS,
    currentMonthKey,
    formatMonthLabel,
    relDate,
    getState,
    saveState,
    resetDemo,
    applyPreferences,
    registerAccount,
    authenticate,
    formatMoney,
    formatDateShort,
    escapeHtml,
    getCategory,
    getWallet,
    getTotalBalance,
    getMonthTransactions,
    getMonthSummary,
    getCategorySpending,
    getBudgetWarnings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    restoreTransaction,
    showToast,
    queueFlashToast,
    renderAppShell,
    renderDonutSVG
  };
})(window);
