import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchLatestGoldPrice } from '../api/goldApi';
import { PriceAlert, GoldPriceData, PriceHistoryEntry } from '../types/gold';
import { sendPriceAlertNotification } from '../utils/notifications';
import { formatPrice, generateId } from '../utils/formatter';
import { GOLD_TYPE_LABELS, PRICE_DIRECTION_LABELS } from '../types/gold';

const BACKGROUND_FETCH_TASK = 'GOLD_PRICE_CHECK_TASK';
const ALERTS_STORAGE_KEY = '@price_alerts';
const HISTORY_STORAGE_KEY = '@gold_price_history';
const MAX_HISTORY_ENTRIES = 500;

async function checkPriceAlerts(): Promise<BackgroundFetch.BackgroundFetchResult> {
  try {
    // Fetch latest price
    const priceData = await fetchLatestGoldPrice();

    // Save to history
    await savePriceToHistory(priceData);

    // Load alerts
    const alertsJson = await AsyncStorage.getItem(ALERTS_STORAGE_KEY);
    if (!alertsJson) return BackgroundFetch.BackgroundFetchResult.NoData;

    const alerts: PriceAlert[] = JSON.parse(alertsJson);
    const enabledAlerts = alerts.filter((a) => a.enabled);

    if (enabledAlerts.length === 0) return BackgroundFetch.BackgroundFetchResult.NoData;

    let triggered = false;

    for (const alert of enabledAlerts) {
      const price =
        alert.goldType === 'goldBar' ? priceData.goldBar : priceData.goldOrnament;
      const currentPrice =
        alert.priceDirection === 'buy' ? price.buy : price.sell;

      const isTriggered =
        alert.condition === 'gte'
          ? currentPrice >= alert.targetPrice
          : currentPrice <= alert.targetPrice;

      if (isTriggered) {
        triggered = true;

        const title = `🔔 ราคาทองถึงเป้าหมาย!`;
        const body = `${GOLD_TYPE_LABELS[alert.goldType]} ${PRICE_DIRECTION_LABELS[alert.priceDirection]}: ฿${formatPrice(currentPrice)} (เป้า: ${alert.condition === 'gte' ? '≥' : '≤'} ฿${formatPrice(alert.targetPrice)})`;

        await sendPriceAlertNotification(title, body);

        // Mark alert as triggered
        alert.enabled = false;
        alert.triggeredAt = Date.now();
      }
    }

    // Save updated alerts
    if (triggered) {
      await AsyncStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    }

    return triggered
      ? BackgroundFetch.BackgroundFetchResult.NewData
      : BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    console.error('Background price check failed:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
}

async function savePriceToHistory(priceData: GoldPriceData): Promise<void> {
  try {
    const historyJson = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
    const history: PriceHistoryEntry[] = historyJson ? JSON.parse(historyJson) : [];

    // Avoid duplicate
    const lastEntry = history[0];
    const isDuplicate =
      lastEntry &&
      lastEntry.goldBar.buy === priceData.goldBar.buy &&
      lastEntry.goldBar.sell === priceData.goldBar.sell &&
      lastEntry.goldOrnament.buy === priceData.goldOrnament.buy &&
      lastEntry.goldOrnament.sell === priceData.goldOrnament.sell;

    if (!isDuplicate) {
      const entry: PriceHistoryEntry = {
        id: generateId(),
        goldBar: priceData.goldBar,
        goldOrnament: priceData.goldOrnament,
        updateDate: priceData.updateDate,
        updateTime: priceData.updateTime,
        timestamp: priceData.timestamp,
      };
      const newHistory = [entry, ...history].slice(0, MAX_HISTORY_ENTRIES);
      await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
    }
  } catch (error) {
    console.error('Failed to save price to history:', error);
  }
}

// Define the task
TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
  return await checkPriceAlerts();
});

export async function registerBackgroundFetch(): Promise<void> {
  try {
    await BackgroundFetch.registerTaskAsync(BACKGROUND_FETCH_TASK, {
      minimumInterval: 15 * 60, // 15 minutes (Android minimum)
      stopOnTerminate: false,
      startOnBoot: true,
    });
    console.log('Background fetch task registered');
  } catch (error) {
    console.error('Background fetch registration failed:', error);
  }
}

export async function unregisterBackgroundFetch(): Promise<void> {
  try {
    await BackgroundFetch.unregisterTaskAsync(BACKGROUND_FETCH_TASK);
  } catch (error) {
    // Task might not be registered
  }
}

export { BACKGROUND_FETCH_TASK };
