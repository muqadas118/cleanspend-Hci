<div align="center">

# ClearSpend — Personal Expense Tracker & Monthly Budget Planner

**A cross-platform, offline-first personal finance Website (12 pages) and Companion Mobile App (13+ screens)**  
**Human–Computer Interaction Design Project** &bull; **Muqadas Rehman**

![Platform Web](https://img.shields.io/badge/Website-12_Connected_Pages-0F5132?style=flat-square)
![Platform Mobile](https://img.shields.io/badge/Mobile_App-React_Native_%2B_Expo_58-1B7A54?style=flat-square)
![Charts](https://img.shields.io/badge/Analytics-Custom_Offline_SVG_Charts-C98A28?style=flat-square)
![Accessibility](https://img.shields.io/badge/Accessibility-WCAG_2.1_AA_%2F_AAA-334155?style=flat-square)
![Storage](https://img.shields.io/badge/Storage-100%25_Private_%26_Offline-0F5132?style=flat-square)

[**Live Website (Vercel)**](https://clearspend-website-eight.vercel.app/) &nbsp;&bull;&nbsp;
[**Live Mobile App (Vercel)**](https://clearspend-mobile-app.vercel.app/) &nbsp;&bull;&nbsp;
[**Diagrams**](#-architecture--user-flow-diagrams) &nbsp;&bull;&nbsp;
[**Charts**](#-data-visualizations--spending-charts) &nbsp;&bull;&nbsp;
[**Screenshots**](#-product-screenshots) &nbsp;&bull;&nbsp;
[**Run Locally**](#-running-locally)

</div>

---

## Live Deployments (Vercel)

| Platform | Live Vercel URL | GitHub Pages Mirror | Scope & Offline Engine |
| :--- | :--- | :--- | :--- |
| **ClearSpend Website** | **https://clearspend-website-eight.vercel.app/** | `/cleanspend-Hci/` | 12 connected HTML5/CSS3/JS pages backed by persistent `localStorage` auth & ledger state |
| **Companion Mobile App** | **https://clearspend-mobile-app.vercel.app/** | `/cleanspend-Hci/app/` | 13+ connected screens + Planning Hub built with React Native & Expo SDK 58 (`AsyncStorage` persistence) |

> **Instant Demo Access:** Click **"Open Live Demo"** on the website or **"Explore Pre-Loaded Demo"** on mobile — or sign in locally with **`ayesha.khan@clearspend.pk`** / **`clearspend123`**.

---

## Overview & Design Philosophy

ClearSpend replaces cluttered spreadsheets with a quiet, high-clarity **Botanical Fintech** interface (`#F7F9F7` canvas, `#FFFFFF` cards, `#0F5132` pine green primary actions, `#C98A28` amber limit alerts, and `tabular-nums` currency alignment). Every workflow is grounded in HCI principles:

- **Proactive Budget Awareness:** Watch category limits update *live before saving* on the Add Transaction page, plus a daily **Safe-to-Spend** allowance on Home.
- **Mistake-Friendly Undo Safety Net:** Deleting a transaction, logging a bill payment, transferring between wallets, or funding a goal opens an instant **Undo** action toast/snackbar.
- **Sharp, Uncluttered Data Visualization:** Custom offline SVG Donut charts, crisp `0px`-corner column comparisons, and straight-line spending trajectories with clean round axis intervals.
- **Inclusive Accessibility:** Built-in Light Mode, Calm Slate Dark Mode, **WCAG AAA High-Contrast Mode**, **+13% Large Typography**, and full desktop keyboard shortcuts (`N`, `/`, `?`, `Esc`).

---

## Architecture & User Flow Diagrams

### 1. Cross-Platform System Architecture

```mermaid
flowchart LR
    U[User / Student] --> W[ClearSpend Website<br/>12 HTML5/CSS3/JS Pages]
    U --> M[Companion Mobile App<br/>React Native + Expo SDK 58]

    subgraph Core["Shared Domain & Botanical Design System"]
        AUTH[Local Credential Auth<br/>Hashed Accounts + Demo Seed]
        STATE[Unified Ledger Store<br/>Wallets, Categories, Bills, Goals]
        ALERTS[Real-Time Budget Engine<br/>Live Impact + Threshold Alerts]
        CHARTS[Custom Offline SVG Engine<br/>Donut, Column & Trend Charts]
        UNDO[Action Reversal Queue<br/>One-Click Undo Snapbar / Toast]
    end

    W <--> AUTH & STATE & ALERTS & CHARTS & UNDO
    M <--> AUTH & STATE & ALERTS & CHARTS & UNDO

    STATE <--> LS[(Browser localStorage<br/>clearspend_ledger_v4)]
    STATE <--> AS[(Phone AsyncStorage<br/>clearspend_mobile_ledger_v3)]

    W & M --> DEPLOY[GitHub Pages Static Deployment<br/>docs/ & docs/app/]
```

### 2. Expense Logging, Live Impact Check & Alert Sequence

```mermaid
sequenceDiagram
    actor User
    participant Form as Add Transaction Form
    participant Engine as Live Budget Engine
    participant Store as Offline Ledger & Wallets
    participant Views as Dashboard & Analytics

    User->>Form: Tap quick preset amount & select category
    Form->>Engine: Compute projected category spend vs. cap
    Engine-->>Form: Update live progress bar (Safe / Near Limit / Over Cap)
    User->>Form: Submit valid entry (inline validation passed)
    Form->>Store: Deduct wallet balance & append transaction
    Store-->>User: Show confirmation + "Undo" reversal action
    Store-->>Views: Recompute Safe/Day allowance, Donut & 6-Month Trend
```

### 3. Offline Ledger Data Model (Entity–Relationship)

```mermaid
erDiagram
    USER_ACCOUNT ||--o{ WALLET : owns
    USER_ACCOUNT ||--o{ CATEGORY : configures
    USER_ACCOUNT ||--o{ SAVINGS_GOAL : tracks
    USER_ACCOUNT ||--o{ RECURRING_BILL : schedules
    WALLET ||--o{ TRANSACTION : funds
    CATEGORY ||--o{ TRANSACTION : classifies
    RECURRING_BILL }o--|| CATEGORY : billed_under
    RECURRING_BILL }o--|| WALLET : paid_from

    USER_ACCOUNT {
        string email
        string name
        string currency
        number monthlyBudget
        number alertThreshold
    }
    WALLET {
        string id
        string name
        string type
        number balance
    }
    CATEGORY {
        string id
        string name
        string type
        number budget
        string color
    }
    TRANSACTION {
        string id
        string type
        string title
        number amount
        string date
    }
    SAVINGS_GOAL {
        string id
        string name
        number target
        number saved
        string deadline
    }
    RECURRING_BILL {
        string id
        string name
        number amount
        number dueDay
        string paidMonth
    }
```

---

## Data Visualizations & Spending Charts

### Monthly Expense Breakdown (Live Demo Sample — PKR 81,200)

```mermaid
pie showData
    title Monthly Outflow Distribution by Category (PKR 81,200 Total)
    "Rent & Housing (PKR 30,000)" : 30000
    "Groceries & Dining (PKR 19,100)" : 19100
    "Utilities & Wi-Fi (PKR 9,850)" : 9850
    "Transport & Fuel (PKR 8,250)" : 8250
    "Shopping & Clothing (PKR 7,200)" : 7200
    "Education & Books (PKR 2,800)" : 2800
    "Health & Pharmacy (PKR 2,350)" : 2350
    "Leisure & Coffee (PKR 1,650)" : 1650
```

### Budget Utilization & Page Coverage Snapshot

| Metric / Category | Monthly Spend | Monthly Cap | Utilization | Status Cue |
| :--- | :---: | :---: | :---: | :--- |
| **Overall Monthly Ledger** | `PKR 81,200` | `PKR 95,000` | **85%** | Near Threshold (`80%` trigger) |
| **Shopping & Clothing** | `PKR 7,200` | `PKR 8,000` | **90%** | Warning Alert Active |
| **Groceries & Dining** | `PKR 19,100` | `PKR 22,000` | **87%** | Warning Alert Active |
| **Rent & Housing** | `PKR 30,000` | `PKR 38,000` | **79%** | Within Safe Pace |
| **Utilities & Wi-Fi** | `PKR 9,850` | `PKR 14,000` | **70%** | Within Safe Pace |
| **Net Monthly Savings Rate** | `PKR 73,800` | `20%` Target | **48%** | Exceeds 50/30/20 Benchmark |

---

## Product Screenshots

### ClearSpend Website (12 Connected Pages)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-welcome.png" alt="ClearSpend Website Landing Page with Interactive 3D Savings Jar" />
      <br /><sub><strong>1. Welcome &amp; Interactive 3D Savings Jar</strong> (<code>index.html</code>) &mdash; Hero savings jar with coin-drop interaction, live monthly snapshot &amp; 50/30/20 calculator</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-dashboard.png" alt="ClearSpend Website Dashboard Overview" />
      <br /><sub><strong>2. Main Workspace Dashboard</strong> (<code>dashboard.html</code>) &mdash; KPI summary, Safe-to-Spend daily allowance, proactive category alert, Quick Log &amp; Spending Mix</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-analytics.png" alt="ClearSpend Website Analytics and Custom Financial Charts" />
      <br /><sub><strong>3. Analytics &amp; Spending Reports</strong> (<code>analytics.html</code>) &mdash; Sharp-cornered Category Donut, Income vs. Expense columns, 6-Month Spending Trend, CSV &amp; Print</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-budget.png" alt="ClearSpend Monthly Budget Planner" />
      <br /><sub><strong>4. Monthly Budget Planner</strong> (<code>budget.html</code>) &mdash; Interactive overall cap &amp; per-category limits, mismatch check, and 50/30/20 planning guide</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-transactions.png" alt="ClearSpend Transactions Ledger History" />
      <br /><sub><strong>5. Transactions History</strong> (<code>transactions.html</code>) &mdash; Instant search highlighting, period/category/wallet filters, inline modal edit &amp; Undo delete</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/screenshots/web-goals.png" alt="ClearSpend Savings Goals" />
      <br /><sub><strong>6. Savings Goals</strong> (<code>goals.html</code>) &mdash; Circular progress rings, monthly savings pace calculator &amp; wallet-funded contributions with Undo</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Complete 12-Page Website Map</strong></summary>

1. `index.html` — Landing page, interactive 3D glass savings jar, live snapshot & 50/30/20 budget estimator
2. `login.html` — Local credential verification + Demo quick sign-in
3. `signup.html` — 2-step guided account creation & monthly cap onboarding
4. `dashboard.html` — KPIs, Safe/Day allowance, proactive alerts, Quick Log Expense, clickable row preview modal
5. `add-expense.html` — Copy Last Expense, quick chips, category grid, Live Budget Impact preview, 0/140 note counter
6. `transactions.html` — Highlighted search, date/category/wallet filters, sort, inline modal editing, Undo delete, print report
7. `budget.html` — Overall spending ceiling, allocation mismatch detector, editable category bars, 50/30/20 guide
8. `analytics.html` — Custom SVG Donut, sharp Income vs. Expense bars, 6-Month Spending Trend, insights, CSV & Print export
9. `goals.html` — Circular progress rings, deadline monthly pace needed, goal creation & wallet funding with Undo
10. `bills.html` — Due countdown pills, unpaid/paid filters, 1-click "Mark as Paid" auto-ledger logging with Undo
11. `wallets.html` — Liquid net worth bar, bank/digital/cash account cards, wallet-to-wallet transfers & custom categories
12. `settings.html` — Currency switcher (`PKR`/`USD`/`EUR`), threshold slider, Dark/High-Contrast/Large Text live preview, JSON export & guarded demo reset

</details>

---

### Companion Mobile App (13+ Connected Screens)

<table>
  <tr>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-welcome.png" alt="Mobile Welcome Screen with Savings Jar" />
      <br /><sub><strong>Onboarding &amp; 3D Jar</strong><br/>Tap-to-save jar &amp; quick demo entry</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-dashboard.png" alt="Mobile Home Dashboard" />
      <br /><sub><strong>Home Dashboard</strong><br/>Deep pine card, daily allowance &amp; alerts</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-add.png" alt="Mobile Add Transaction with Live Impact" />
      <br /><sub><strong>Add Entry + Live Impact</strong><br/>Quick presets &amp; real-time cap bar</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-budget.png" alt="Mobile Monthly Budget Planner" />
      <br /><sub><strong>Budget Planner</strong><br/>Per-category limits &amp; mismatch check</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-analytics-charts.png" alt="Mobile Sharp Income vs Expense and Trend Charts" />
      <br /><sub><strong>Analytics Charts</strong><br/>Sharp bars, 6-month trend &amp; donut</sub>
    </td>
    <td width="33%" align="center">
      <img src="./assets/screenshots/mob-goals.png" alt="Mobile Savings Goals Screen" />
      <br /><sub><strong>Savings Goals</strong><br/>Progress rings &amp; monthly savings pace</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>Complete 14-Screen Mobile Navigation Map</strong></summary>

1. **Welcome** (`WelcomeScreen.js`) — Interactive savings jar, live cap preview, onboarding actions
2. **Sign In** (`LoginScreen.js`) — Local email/password verification + Demo sign-in
3. **Create Account** (`SignUpScreen.js`) — 2-step mobile onboarding & budget initialization
4. **Home Dashboard** (`DashboardScreen.js`) — Hero balance card, `PKR 920/day` allowance, quick actions, filtered activity
5. **Add Transaction** (`AddTransactionScreen.js`) — `KeyboardAvoidingView`, Copy Last, suggestion chips, Live Impact bar
6. **Ledger History** (`TransactionsScreen.js`) — Period pills (`All Dates`, `This Month`, `Last Month`), search, category filters, Undo delete
7. **Transaction Detail** (`TransactionDetailScreen.js`) — Inspect, inline edit, 1-tap Duplicate for Today, or delete with Undo
8. **Budget Planner** (`BudgetPlannerScreen.js`) — Overall cap + live category limits + 50/30/20 breakdown
9. **Planning Hub** (`MoreScreen.js`) — Account card + Help & Quick Tips modal + tool directory
10. **Analytics & Reports** (`AnalyticsScreen.js`) — Custom `react-native-svg` Donut, Column & Trend charts
11. **Savings Goals** (`GoalsScreen.js`) — Circular rings, monthly contribution target & wallet transfers
12. **Recurring Bills** (`BillsScreen.js`) — Countdown urgency pills & 1-tap Mark as Paid auto-logging
13. **Wallets & Transfers** (`WalletsScreen.js`) — Share allocation bar, inter-wallet transfers & custom categories
14. **Settings & Accessibility** (`SettingsScreen.js`) — Live Readability Preview, Dark Mode, High-Contrast WCAG AAA & Large Text

</details>

---

## HCI Principles & Usability Applied

| HCI Principle | How It Is Implemented in ClearSpend |
| :--- | :--- |
| **Visibility of System Status** | Real-time KPI totals, live progress bars, daily safe spending badge, and countdown pills on unpaid bills |
| **Error Prevention & Validation** | Inline field validation with auto-focus on errors, wallet mismatch guards, and live over-budget preview *before* saving |
| **User Control & Freedom (Undo)** | Instant Undo toast/snackbar across transaction deletes, bill payments, wallet transfers, and goal contributions |
| **Fitts's Law & Ergonomics** | Minimum `44x44px` touch targets, thumb-reachable `+ Add` center tab, and Dashboard Quick Log Expense form |
| **Flexibility & Efficiency of Use** | Keyboard shortcuts (`N` new entry, `/` search, `?` help modal, `Esc` close), Copy Last Expense & quick amount chips |
| **Accessibility (WCAG 2.1 AA/AAA)** | Dedicated Dark Mode, High-Contrast AAA toggle, `+13%` Large Typography scaling, and screen-reader ARIA labels |

---

## Repository Structure

```text
cleanspend-Hci/
├── website/              # Standalone 12-page HTML5 / CSS3 / Vanilla JS web app (zero build required)
├── mobile-app/           # React Native + Expo SDK 58 companion mobile app (iOS, Android APK & Web)
│   ├── src/
│   │   ├── theme.js      # Botanical Fintech tokens (Light, Dark, WCAG AAA High-Contrast & Large Text)
│   │   ├── store.js      # Offline AsyncStorage state store + auth + Undo queue + router
│   │   ├── components/   # Accessible UI primitives, PhoneShell & Tab Bar
│   │   └── screens/      # All 14 connected screens
│   ├── app.json          # Android (com.clearspend.ledger) & Web configuration
│   └── eas.json          # Expo EAS Android APK preview build profile
├── docs/                 # Static production output hosted on GitHub Pages (/ & /app/)
└── assets/screenshots/   # Product screenshots embedded in this README
```

---

## Running Locally

### 1. Website (Zero Build Steps)
Open **`website/index.html`** directly in any modern browser, or serve locally:
```bash
cd website
npx serve .
```

### 2. Mobile App (Expo Go, Web Preview & Android APK)
```bash
cd mobile-app
npm install

# Run interactive browser preview
npm run web

# Run on Android / iOS phone via Expo Go (scan QR code)
npx expo start

# Build an installable Android APK using Expo EAS
npx eas-cli build -p android --profile preview
```
