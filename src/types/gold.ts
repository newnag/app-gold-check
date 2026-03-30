export interface GoldPriceRaw {
  buy: string;
  sell: string;
}

export interface GoldApiResponse {
  status: string;
  response: {
    update_date: string;
    update_time: string;
    price: {
      gold: GoldPriceRaw;
      gold_bar: GoldPriceRaw;
    };
  };
}

export interface GoldPrice {
  buy: number;
  sell: number;
}

export interface GoldPriceData {
  goldBar: GoldPrice;
  goldOrnament: GoldPrice;
  updateDate: string;
  updateTime: string;
  timestamp: number;
}

export interface PriceHistoryEntry {
  id: string;
  goldBar: GoldPrice;
  goldOrnament: GoldPrice;
  updateDate: string;
  updateTime: string;
  timestamp: number;
}

export type GoldType = 'goldBar' | 'goldOrnament';
export type PriceDirection = 'buy' | 'sell';
export type AlertCondition = 'gte' | 'lte';

export interface PriceAlert {
  id: string;
  goldType: GoldType;
  priceDirection: PriceDirection;
  condition: AlertCondition;
  targetPrice: number;
  enabled: boolean;
  createdAt: number;
  triggeredAt?: number;
}

export type WeightUnit = 'bahtGold' | 'gram' | 'troyOunce';

export const GOLD_TYPE_LABELS: Record<GoldType, string> = {
  goldBar: 'ทองแท่ง',
  goldOrnament: 'ทองรูปพรรณ',
};

export const PRICE_DIRECTION_LABELS: Record<PriceDirection, string> = {
  buy: 'รับซื้อ',
  sell: 'ขายออก',
};

export const ALERT_CONDITION_LABELS: Record<AlertCondition, string> = {
  gte: '≥ มากกว่าหรือเท่ากับ',
  lte: '≤ น้อยกว่าหรือเท่ากับ',
};

export const WEIGHT_UNIT_LABELS: Record<WeightUnit, string> = {
  bahtGold: 'บาททอง',
  gram: 'กรัม',
  troyOunce: 'ออนซ์ทรอย',
};
