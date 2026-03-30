import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useSettingsStore } from '../store/settingsStore';

import HomeScreen from '../screens/HomeScreen';
import ChartScreen from '../screens/ChartScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ConverterScreen from '../screens/ConverterScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AlertFormScreen from '../screens/AlertFormScreen';

export type RootTabParamList = {
  Home: undefined;
  Chart: undefined;
  History: undefined;
  Converter: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AlertForm: { alertId?: string } | undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabIcon({ name, color, size }: { name: string; color: string; size: number }) {
  const icons: Record<string, string> = {
    Home: '🏠',
    Chart: '📈',
    History: '📋',
    Converter: '⚖️',
    Settings: '⚙️',
  };
  return (
    <Text style={{ fontSize: size - 4 }}>
      {icons[name] || '•'}
    </Text>
  );
}

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => (
          <TabIcon name={route.name} color={color} size={size} />
        ),
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: colors.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'ราคาทอง', tabBarLabel: 'ราคาทอง' }}
      />
      <Tab.Screen
        name="Chart"
        component={ChartScreen}
        options={{ title: 'กราฟราคา', tabBarLabel: 'กราฟ' }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'ประวัติราคา', tabBarLabel: 'ประวัติ' }}
      />
      <Tab.Screen
        name="Converter"
        component={ConverterScreen}
        options={{ title: 'แปลงค่า', tabBarLabel: 'แปลงค่า' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'ตั้งค่า', tabBarLabel: 'ตั้งค่า' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { colors, isDark } = useTheme();

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.text,
      border: colors.border,
      notification: colors.notification,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AlertForm"
          component={AlertFormScreen}
          options={{
            title: 'ตั้งค่าแจ้งเตือน',
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: '#FFFFFF',
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
