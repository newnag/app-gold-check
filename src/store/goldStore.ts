import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoldPriceData, PriceHistoryEntry, GOLD_TYPE_LABELS, PRICE_DIRECTION_LABELS } from '../types/gold';
import { fetchLatestGoldPrice } from '../api/goldApi';
import { generateId, formatPrice } from '../utils/formatter';
import { sendPriceAlertNotification } from '../utils/notifications';
import { useAlertStore } from './alertStore';

const HISTORY_STORAGE_KEY = '@gold_price_history';
const MAX_HISTORY_ENTRIES = 500;

interface GoldStore {
  currentPrice: GoldPriceData | null;
  previousPrice: GoldPriceData | null;
  priceHistory: PriceHistoryEntry[];
  isLoading: boolean;
  error: string | null;
  lastFetchTime: number | null;

  fetchPrice: () => Promise<void>;
  loadHistory: () => Promise<void>;
  clearHistory: () => Promise<void>;
}

export const useGoldStore = create<GoldStore>((set, get) => ({
  currentPrice: null,
  previousPrice: null,
  priceHistory: [],
  isLoading: false,
  error: null,
  lastFetchTime: null,

  fetchPrice: async () => {
    set({ isLoading: true, error: null });
    try {
      const price = await fetchLatestGoldPrice();
      const { currentPrice, priceHistory } = get();

      const historyEntry: PriceHistoryEntry = {
        id: generateId(),
        goldBar: price.goldBar,
        goldOrnament: price.goldOrnament,
        updateDate: price.updateDate,
        updateTime: price.updateTime,
        timestamp: price.timestamp,
      };

      // Avoid duplicate entries if price hasn't changed
      const lastEntry = priceHistory[0];
      const isDuplicate =
        lastEntry &&
        lastEntry.goldBar.buy === price.goldBar.buy &&
        lastEntry.goldBar.sell === price.goldBar.sell &&
        lastEntry.goldOrnament.buy === price.goldOrnament.buy &&
        lastEntry.goldOrnament.sell === price.goldOrnament.sell;

      let newHistory = priceHistory;
      if (!isDuplicate) {
        newHistory = [historyEntry, ...priceHistory].slice(0, MAX_HISTORY_ENTRIES);
        await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
      }

      set({
        currentPrice: price,
        previousPrice: currentPrice,
        priceHistory: newHistory,
        isLoading: false,
        lastFetchTime: Date.now(),
      });

      // Check alerts against the new price (foreground)
      try {
        const alertState = useAlertStore.getState();
        const enabledAlerts = alertState.alerts.filter((a) => a.enabled);

        for (const alert of enabledAlerts) {
          const priceObj =
            alert.goldType === 'goldBar' ? price.goldBar : price.goldOrnament;
          const alertPrice =
            alert.priceDirection === 'buy' ? priceObj.buy : priceObj.sell;

          const isTriggered =
            alert.condition === 'gte'
              ? alertPrice >= alert.targetPrice
              : alertPrice <= alert.targetPrice;

          if (isTriggered) {
            const title = '🔔 ราคาทองถึงเป้าหมาย!';
            const body = `${GOLD_TYPE_LABELS[alert.goldType]} ${PRICE_DIRECTION_LABELS[alert.priceDirection]}: ฿${formatPrice(alertPrice)} (เป้า: ${alert.condition === 'gte' ? '≥' : '≤'} ฿${formatPrice(alert.targetPrice)})`;

            await sendPriceAlertNotification(title, body);
            await alertState.markTriggered(alert.id);
          }
        }
      } catch (alertError) {
        console.error('Foreground alert check failed:', alertError);
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'ไม่สามารถดึงข้อมูลราคาทองได้',
      });
    }
  },

  loadHistory: async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        const history: PriceHistoryEntry[] = JSON.parse(stored);
        set({ priceHistory: history });
      }
    } catch {
      // ignore parse errors
    }
  },

  clearHistory: async () => {
    await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    set({ priceHistory: [] });
  },
}));
