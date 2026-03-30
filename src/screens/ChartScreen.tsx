import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../theme/ThemeProvider';
import { useGoldStore } from '../store/goldStore';
import { GoldType } from '../types/gold';
import GoldTypeSelector from '../components/GoldTypeSelector';
import EmptyState from '../components/EmptyState';
import { formatPrice, formatTime } from '../utils/formatter';

type TimeRange = 'today' | 'week' | 'month' | 'all';

const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  today: 'วันนี้',
  week: 'สัปดาห์',
  month: 'เดือน',
  all: 'ทั้งหมด',
};

export default function ChartScreen() {
  const { colors } = useTheme();
  const { priceHistory } = useGoldStore();
  const [goldType, setGoldType] = useState<GoldType>('goldBar');
  const [timeRange, setTimeRange] = useState<TimeRange>('today');

  const screenWidth = Dimensions.get('window').width - 32;

  const filteredHistory = useMemo(() => {
    const now = Date.now();
    let cutoff: number;
    switch (timeRange) {
      case 'today':
        cutoff = now - 24 * 60 * 60 * 1000;
        break;
      case 'week':
        cutoff = now - 7 * 24 * 60 * 60 * 1000;
        break;
      case 'month':
        cutoff = now - 30 * 24 * 60 * 60 * 1000;
        break;
      case 'all':
      default:
        cutoff = 0;
    }
    return priceHistory
      .filter((entry) => entry.timestamp >= cutoff)
      .reverse(); // oldest first for chart
  }, [priceHistory, timeRange]);

  const chartData = useMemo(() => {
    if (filteredHistory.length === 0) return null;

    // Limit data points for performance
    const maxPoints = 20;
    const step = Math.max(1, Math.floor(filteredHistory.length / maxPoints));
    const sampled = filteredHistory.filter((_, i) => i % step === 0 || i === filteredHistory.length - 1);

    const sellPrices = sampled.map((entry) =>
      goldType === 'goldBar' ? entry.goldBar.sell : entry.goldOrnament.sell
    );
    const buyPrices = sampled.map((entry) =>
      goldType === 'goldBar' ? entry.goldBar.buy : entry.goldOrnament.buy
    );
    const labels = sampled.map((entry) => formatTime(entry.timestamp));

    // Show fewer labels to avoid overlap
    const labelStep = Math.max(1, Math.floor(labels.length / 5));
    const sparseLabels = labels.map((label, i) =>
      i % labelStep === 0 || i === labels.length - 1 ? label : ''
    );

    return { sellPrices, buyPrices, labels: sparseLabels };
  }, [filteredHistory, goldType]);

  // Stats
  const stats = useMemo(() => {
    if (filteredHistory.length === 0) return null;
    const prices = filteredHistory.map((e) =>
      goldType === 'goldBar' ? e.goldBar.sell : e.goldOrnament.sell
    );
    return {
      high: Math.max(...prices),
      low: Math.min(...prices),
      latest: prices[prices.length - 1],
      change: prices.length > 1 ? prices[prices.length - 1] - prices[0] : 0,
    };
  }, [filteredHistory, goldType]);

  if (priceHistory.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="📈"
          title="ยังไม่มีข้อมูลกราฟ"
          message="กราฟจะเริ่มแสดงหลังจากแอปเก็บข้อมูลราคาทองได้สักพัก กรุณาเปิดแอปเป็นระยะเพื่อสะสมข้อมูล"
        />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <GoldTypeSelector selected={goldType} onSelect={setGoldType} />

      {/* Time Range Selector */}
      <View style={styles.timeRangeContainer}>
        {(Object.keys(TIME_RANGE_LABELS) as TimeRange[]).map((range) => (
          <View
            key={range}
            style={[
              styles.timeRangeButton,
              timeRange === range && { backgroundColor: colors.primary },
              timeRange !== range && { backgroundColor: colors.surfaceVariant },
            ]}
          >
            <Text
              style={[
                styles.timeRangeLabel,
                { color: timeRange === range ? '#FFFFFF' : colors.textSecondary },
              ]}
              onPress={() => setTimeRange(range)}
            >
              {TIME_RANGE_LABELS[range]}
            </Text>
          </View>
        ))}
      </View>

      {/* Stats */}
      {stats && (
        <View style={[styles.statsContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>สูงสุด</Text>
            <Text style={[styles.statValue, { color: colors.up }]}>฿{formatPrice(stats.high)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>ต่ำสุด</Text>
            <Text style={[styles.statValue, { color: colors.down }]}>฿{formatPrice(stats.low)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>เปลี่ยนแปลง</Text>
            <Text
              style={[
                styles.statValue,
                { color: stats.change >= 0 ? colors.up : colors.down },
              ]}
            >
              {stats.change >= 0 ? '+' : ''}{formatPrice(stats.change)}
            </Text>
          </View>
        </View>
      )}

      {/* Chart */}
      {chartData && chartData.sellPrices.length > 1 ? (
        <View style={styles.chartWrapper}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>ราคาขายออก</Text>
          <LineChart
            data={{
              labels: chartData.labels,
              datasets: [{ data: chartData.sellPrices, color: () => colors.chartLine, strokeWidth: 2 }],
            }}
            width={screenWidth}
            height={220}
            yAxisLabel="฿"
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: 0,
              color: () => colors.chartLine,
              labelColor: () => colors.textSecondary,
              propsForDots: {
                r: '3',
                strokeWidth: '1',
                stroke: colors.primary,
              },
              propsForBackgroundLines: {
                strokeDasharray: '',
                stroke: colors.border,
                strokeWidth: 0.5,
              },
            }}
            bezier
            style={styles.chart}
          />

          <Text style={[styles.chartTitle, { color: colors.text, marginTop: 20 }]}>ราคารับซื้อ</Text>
          <LineChart
            data={{
              labels: chartData.labels,
              datasets: [{ data: chartData.buyPrices, color: () => colors.buy, strokeWidth: 2 }],
            }}
            width={screenWidth}
            height={220}
            yAxisLabel="฿"
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: 0,
              color: () => colors.buy,
              labelColor: () => colors.textSecondary,
              propsForDots: {
                r: '3',
                strokeWidth: '1',
                stroke: colors.buy,
              },
              propsForBackgroundLines: {
                strokeDasharray: '',
                stroke: colors.border,
                strokeWidth: 0.5,
              },
            }}
            bezier
            style={styles.chart}
          />
        </View>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
            ข้อมูลในช่วงเวลานี้ยังไม่เพียงพอสำหรับแสดงกราฟ
          </Text>
        </View>
      )}

      <Text style={[styles.note, { color: colors.textMuted }]}>
        จำนวนข้อมูล: {filteredHistory.length} รายการ
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  timeRangeLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  chartWrapper: {
    paddingHorizontal: 16,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  chart: {
    borderRadius: 12,
  },
  noDataContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
  },
  note: {
    fontSize: 11,
    textAlign: 'center',
    marginVertical: 16,
  },
});
