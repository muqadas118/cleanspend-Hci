import React, { useEffect } from 'react';
import { View, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ClearSpendProvider, useClearSpend } from './src/store';
import { PhoneShell, BottomTabBar, UndoSnackbar } from './src/components/UI';

import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import TransactionDetailScreen from './src/screens/TransactionDetailScreen';
import BudgetPlannerScreen from './src/screens/BudgetPlannerScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import BillsScreen from './src/screens/BillsScreen';
import WalletsScreen from './src/screens/WalletsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import MoreScreen from './src/screens/MoreScreen';

function AppRouter() {
  const { currentRoute, canGoBack, goBack, state, theme } = useClearSpend();
  const routeName = currentRoute.name;
  const isAuthScreen = ['Welcome', 'Login', 'SignUp'].includes(routeName);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack, goBack]);

  function renderScreen() {
    switch (routeName) {
      case 'Welcome':
        return <WelcomeScreen />;
      case 'Login':
        return <LoginScreen />;
      case 'SignUp':
        return <SignUpScreen />;
      case 'Dashboard':
        return <DashboardScreen />;
      case 'AddTransaction':
        return <AddTransactionScreen />;
      case 'Transactions':
        return <TransactionsScreen />;
      case 'TransactionDetail':
        return <TransactionDetailScreen />;
      case 'Budget':
        return <BudgetPlannerScreen />;
      case 'Analytics':
        return <AnalyticsScreen />;
      case 'Goals':
        return <GoalsScreen />;
      case 'Bills':
        return <BillsScreen />;
      case 'Wallets':
        return <WalletsScreen />;
      case 'Settings':
        return <SettingsScreen />;
      case 'More':
      default:
        return <MoreScreen />;
    }
  }

  return (
    <PhoneShell>
      <StatusBar style={state.user.theme === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgCanvas }} edges={['top', 'bottom']}>
        <View style={{ flex: 1 }}>{renderScreen()}</View>
        {!isAuthScreen && <BottomTabBar />}
        <UndoSnackbar />
      </SafeAreaView>
    </PhoneShell>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ClearSpendProvider>
        <AppRouter />
      </ClearSpendProvider>
    </SafeAreaProvider>
  );
}
