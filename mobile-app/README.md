# ClearSpend — Companion Mobile App (HCI Design Project #15)

**Topic:** Personal Expense Tracker with Monthly Budget Planner  
**Tech Stack:** React Native, Expo SDK 58, React Context API, `react-native-svg`, `@expo/vector-icons`

## How to Open & Run
1. Make sure **Node.js** (v18+ or v20+) is installed.
2. Open a terminal inside this folder and install dependencies:
   ```bash
   npm install
   ```
3. Run the mobile app in your browser (interactive phone preview):
   ```bash
   npm run web
   ```
   Or scan the QR code with **Expo Go** on Android/iOS:
   ```bash
   npx expo start
   ```

## Included Screens (13 Connected Mobile Screens)
1. **Welcome / Onboarding** (`src/screens/WelcomeScreen.js`)
2. **Login** (`src/screens/LoginScreen.js`)
3. **2-Step Sign Up & Monthly Budget Setup** (`src/screens/SignUpScreen.js`)
4. **Home Dashboard** (`src/screens/DashboardScreen.js`)
5. **Add Transaction with Live Budget Impact** (`src/screens/AddTransactionScreen.js`)
6. **Transactions History** (`src/screens/TransactionsScreen.js`)
7. **Transaction Detail & Inline Edit** (`src/screens/TransactionDetailScreen.js`)
8. **Monthly Budget Planner** (`src/screens/BudgetPlannerScreen.js`)
9. **Analytics & SVG Charts** (`src/screens/AnalyticsScreen.js`)
10. **Savings Goals** (`src/screens/GoalsScreen.js`)
11. **Recurring Bills & Reminders** (`src/screens/BillsScreen.js`)
12. **Wallets & Transfers** (`src/screens/WalletsScreen.js`)
13. **Profile & Accessibility Settings** (`src/screens/SettingsScreen.js`)
*(Plus `MoreScreen.js` Planning & Account hub with Quick Help & Tips modal)*
