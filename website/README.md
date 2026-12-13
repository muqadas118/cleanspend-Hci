# ClearSpend — Website (HCI Design Project #15)

**Topic:** Personal Expense Tracker with Monthly Budget Planner  
**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Custom Offline SVG Charts, `localStorage`

## How to Open & Run
1. Extract this ZIP folder.
2. Double-click **`index.html`** to open ClearSpend directly in any modern browser (Chrome, Edge, Firefox, Safari) — **no build tools or server setup required**.
3. *(Optional)* To run on a local server:
   ```bash
   npx serve .
   ```

## Included Pages (12 Connected Pages)
1. `index.html` — Welcome / Landing Page with live synced ledger preview
2. `login.html` — Sign In with inline validation & quick demo login
3. `signup.html` — 2-Step Sign Up & Monthly Budget Onboarding
4. `dashboard.html` — Overview Dashboard (KPIs, overspend alerts, budget pace, quick-log, SVG donut, clickable recent activity)
5. `add-expense.html` — Add Expense / Income with quick presets & Live Budget Impact Preview
6. `transactions.html` — Transactions History (search, filters, sort, inline edit modal, delete with Undo toast)
7. `budget.html` — Monthly Budget Planner (overall cap, 8 category limits, mismatch warning, 50/30/20 guide)
8. `analytics.html` — Analytics & Spending Reports (SVG donut, Income vs Expense bar chart, 6-month trend, CSV export, print view)
9. `goals.html` — Savings Goals (circular SVG rings, wallet-funded contributions with Undo)
10. `bills.html` — Recurring Bills & Reminders (one-click Mark as Paid auto-logging with Undo)
11. `wallets.html` — Wallets & Categories (consolidated balance bar, wallet-to-wallet transfers, custom categories)
12. `settings.html` — Profile, Currency, Alert Threshold, Dark Theme, WCAG AAA High-Contrast Mode, Large Typography & Demo Reset

## Keyboard Shortcuts
- `N` — Open Add Transaction
- `/` — Focus Search in Transactions
- `?` — Open Quick Help & Shortcuts modal
- `Esc` — Close any open modal or mobile navigation drawer
