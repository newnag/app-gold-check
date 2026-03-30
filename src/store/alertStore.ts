import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PriceAlert, GoldType, PriceDirection, AlertCondition } from '../types/gold';
import { generateId } from '../utils/formatter';

const ALERTS_STORAGE_KEY = '@price_alerts';

interface AlertStore {
  alerts: PriceAlert[];
  isLoaded: boolean;

  loadAlerts: () => Promise<void>;
  addAlert: (params: {
    goldType: GoldType;
    priceDirection: PriceDirection;
    condition: AlertCondition;
    targetPrice: number;
  }) => Promise<void>;
  removeAlert: (id: string) => Promise<void>;
  toggleAlert: (id: string) => Promise<void>;
  updateAlert: (id: string, params: Partial<PriceAlert>) => Promise<void>;
  markTriggered: (id: string) => Promise<void>;
}

async function persistAlerts(alerts: PriceAlert[]) {
  await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
}

export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  isLoaded: false,

  loadAlerts: async () => {
    try {
      const stored = await AsyncStorage.getItem(ALERTS_STORAGE_KEY);
      if (stored) {
        const alerts: PriceAlert[] = JSON.parse(stored);
        set({ alerts, isLoaded: true });
      } else {
        set({ isLoaded: true });
      }
    } catch {
      set({ isLoaded: true });
    }
  },

  addAlert: async ({ goldType, priceDirection, condition, targetPrice }) => {
    const newAlert: PriceAlert = {
      id: generateId(),
      goldType,
      priceDirection,
      condition,
      targetPrice,
      enabled: true,
      createdAt: Date.now(),
    };
    const newAlerts = [...get().alerts, newAlert];
    set({ alerts: newAlerts });
    await persistAlerts(newAlerts);
  },

  removeAlert: async (id: string) => {
    const newAlerts = get().alerts.filter((a) => a.id !== id);
    set({ alerts: newAlerts });
    await persistAlerts(newAlerts);
  },

  toggleAlert: async (id: string) => {
    const newAlerts = get().alerts.map((a) =>
      a.id === id ? { ...a, enabled: !a.enabled } : a
    );
    set({ alerts: newAlerts });
    await persistAlerts(newAlerts);
  },

  updateAlert: async (id: string, params: Partial<PriceAlert>) => {
    const newAlerts = get().alerts.map((a) =>
      a.id === id ? { ...a, ...params } : a
    );
    set({ alerts: newAlerts });
    await persistAlerts(newAlerts);
  },

  markTriggered: async (id: string) => {
    const newAlerts = get().alerts.map((a) =>
      a.id === id ? { ...a, triggeredAt: Date.now(), enabled: false } : a
    );
    set({ alerts: newAlerts });
    await persistAlerts(newAlerts);
  },
}));
