/**
 * GiftList — социальный вишлист
 * @format
 */

import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar, View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { theme } from './src/theme';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { ListsScreen } from './src/screens/ListsScreen';
import { ListDetailScreen } from './src/screens/ListDetailScreen';
import { AddListScreen } from './src/screens/AddListScreen';
import { AddItemScreen } from './src/screens/AddItemScreen';
import { ShareScreen } from './src/screens/ShareScreen';
import { OpenByLinkScreen } from './src/screens/OpenByLinkScreen';
import { ViewSharedListScreen } from './src/screens/ViewSharedListScreen';

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: theme.colors.bg },
  headerTintColor: theme.colors.text,
  headerTitleStyle: { fontWeight: '700' as const, fontSize: 18 },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: theme.colors.bg },
};

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Вход', headerLargeTitle: false }}
      />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Регистрация' }} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Lists" component={ListsScreen} options={{ title: 'Мои вишлисты' }} />
      <Stack.Screen name="ListDetail" component={ListDetailScreen} options={{ title: 'Список' }} />
      <Stack.Screen name="AddList" component={AddListScreen} options={{ title: 'Новый список' }} />
      <Stack.Screen name="AddItem" component={AddItemScreen} options={{ title: 'Подарок' }} />
      <Stack.Screen name="Share" component={ShareScreen} options={{ title: 'Поделиться' }} />
      <Stack.Screen name="OpenByLink" component={OpenByLinkScreen} options={{ title: 'По ссылке' }} />
      <Stack.Screen name="ViewShared" component={ViewSharedListScreen} options={{ title: 'Вишлист' }} />
    </Stack.Navigator>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.bg }]}>
        <ActivityIndicator size="large" color={theme.colors.teal} />
        <StatusBar barStyle="dark-content" backgroundColor={theme.colors.bg} />
      </View>
    );
  }

  const navTheme = {
    ...DefaultTheme,
    dark: false,
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.teal,
      background: theme.colors.bg,
      card: theme.colors.bg,
      text: theme.colors.text,
      border: theme.colors.bgCardMint,
      notification: theme.colors.rose,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.bg} />
      {user ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default App;
