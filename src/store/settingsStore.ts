import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_STORAGE_KEY = '@app_settings';

interface SettingsStore {
  darkMode: boolean;
  isLoaded: boolean;
  refreshInterval: number; // seconds

  loadSettings: () => Promise<void>;
  toggleDarkMode: () => Promise<void>;
  setRefreshInterval: (seconds: number) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  darkMode: false,
  isLoaded: false,
  refreshInterval: 30,

  loadSettings: async () => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const settings = JSON.parse(stored);
        set({ ...settings, isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  toggleDarkMode: async () => {
    const newDarkMode = !get().darkMode;
    set({ darkMode: newDarkMode });
    const { isLoaded, loadSettings, toggleDarkMode, setRefreshInterval, ...persist } = {
      ...get(),
      darkMode: newDarkMode,
    };
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
      darkMode: newDarkMode,
      refreshInterval: get().refreshInterval,
    }));
  },

  setRefreshInterval: async (seconds: number) => {
    set({ refreshInterval: seconds });
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
      darkMode: get().darkMode,
      refreshInterval: seconds,
    }));
  },
}));
