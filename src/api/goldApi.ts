import axios from 'axios';
import { GoldApiResponse, GoldPriceData } from '../types/gold';

const API_BASE_URL = 'https://api.chnwt.dev/thai-gold-api';

function parsePrice(priceStr: string): number {
  return parseFloat(priceStr.replace(/,/g, ''));
}

export async function fetchLatestGoldPrice(): Promise<GoldPriceData> {
  const response = await axios.get<GoldApiResponse>(`${API_BASE_URL}/latest`, {
    timeout: 10000,
  });

  const { data } = response;

  if (data.status !== 'success') {
    throw new Error('API returned unsuccessful status');
  }

  const { price, update_date, update_time } = data.response;

  return {
    goldBar: {
      buy: parsePrice(price.gold_bar.buy),
      sell: parsePrice(price.gold_bar.sell),
    },
    goldOrnament: {
      buy: parsePrice(price.gold.buy),
      sell: parsePrice(price.gold.sell),
    },
    updateDate: update_date,
    updateTime: update_time,
    timestamp: Date.now(),
  };
}
