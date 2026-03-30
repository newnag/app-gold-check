import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, ActivityIndicator, StyleSheet, AppState } from 'react-native';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import { useSettingsStore } from './src/store/settingsStore';
import { useAlertStore } from './src/store/alertStore';
import { useGoldStore } from './src/store/goldStore';
import { registerForPushNotificationsAsync } from './src/utils/notifications';
import { registerBackgroundFetch } from './src/services/backgroundPriceCheck';
import AppNavigator from './src/navigation/AppNavigator';

function AppContent() {
  const { colors, isDark } = useTheme();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadAlerts = useAlertStore((s) => s.loadAlerts);
  const loadHistory = useGoldStore((s) => s.loadHistory);
  const fetchPrice = useGoldStore((s) => s.fetchPrice);
  const refreshInterval = useSettingsStore((s) => s.refreshInterval);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    async function init() {
      try {
        await Promise.all([loadSettings(), loadAlerts(), loadHistory()]);
        await registerForPushNotificationsAsync();
        await registerBackgroundFetch();
      } catch (error) {
        console.error('Initialization error:', error);
      } finally {
        setIsReady(true);
      }
    }
    init();
  }, []);

  // Foreground price + alert check interval (runs regardless of active screen)
  useEffect(() => {
    if (!isReady) return;

    const interval = setInterval(() => {
      if (appState.current === 'active') {
        fetchPrice();
      }
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [isReady, refreshInterval]);

  // Re-fetch price when app comes back to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        fetchPrice();
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.splash}>
        <Text style={styles.splashEmoji}>🏆</Text>
        <Text style={styles.splashTitle}>เช็คราคาทอง</Text>
        <ActivityIndicator size="large" color="#D4AF37" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#1A1510',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  splashTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#D4AF37',
  },
});
