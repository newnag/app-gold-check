import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { GoldPrice, GoldType, GOLD_TYPE_LABELS } from '../types/gold';
import { formatPrice } from '../utils/formatter';
import PriceChangeIndicator from './PriceChangeIndicator';

interface PriceCardProps {
  goldType: GoldType;
  price: GoldPrice;
  previousPrice?: GoldPrice | null;
}

export default function PriceCard({ goldType, price, previousPrice }: PriceCardProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Text style={[styles.goldIcon]}>
          {goldType === 'goldBar' ? '🪙' : '💍'}
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          {GOLD_TYPE_LABELS[goldType]}
        </Text>
      </View>

      <View style={styles.priceRow}>
        <View style={styles.priceColumn}>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>รับซื้อ</Text>
          <Text style={[styles.priceValue, { color: colors.buy }]}>
            ฿{formatPrice(price.buy)}
          </Text>
          {previousPrice && (
            <PriceChangeIndicator
              current={price.buy}
              previous={previousPrice.buy}
            />
          )}
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.priceColumn}>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>ขายออก</Text>
          <Text style={[styles.priceValue, { color: colors.sell }]}>
            ฿{formatPrice(price.sell)}
          </Text>
          {previousPrice && (
            <PriceChangeIndicator
              current={price.sell}
              previous={previousPrice.sell}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  goldIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  priceColumn: {
    flex: 1,
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  divider: {
    width: 1,
    height: 60,
    marginHorizontal: 12,
  },
});
