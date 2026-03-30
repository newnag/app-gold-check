import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useGoldStore } from '../store/goldStore';
import { PriceHistoryEntry, GoldType } from '../types/gold';
import { formatPrice, formatTimestamp } from '../utils/formatter';
import GoldTypeSelector from '../components/GoldTypeSelector';
import EmptyState from '../components/EmptyState';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { priceHistory } = useGoldStore();
  const [goldType, setGoldType] = useState<GoldType>('goldBar');

  // Group by date
  const groupedHistory = useMemo(() => {
    const groups: Record<string, PriceHistoryEntry[]> = {};
    priceHistory.forEach((entry) => {
      const dateKey = entry.updateDate;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(entry);
    });
    return Object.entries(groups);
  }, [priceHistory]);

  const renderItem = ({ item }: { item: PriceHistoryEntry }) => {
    const price = goldType === 'goldBar' ? item.goldBar : item.goldOrnament;
    return (
      <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.timeColumn}>
          <Text style={[styles.timeText, { color: colors.textSecondary }]}>
            {item.updateTime}
          </Text>
        </View>
        <View style={styles.priceColumn}>
          <Text style={[styles.priceLabel, { color: colors.textMuted }]}>ซื้อ</Text>
          <Text style={[styles.priceText, { color: colors.buy }]}>
            ฿{formatPrice(price.buy)}
          </Text>
        </View>
        <View style={styles.priceColumn}>
          <Text style={[styles.priceLabel, { color: colors.textMuted }]}>ขาย</Text>
          <Text style={[styles.priceText, { color: colors.sell }]}>
            ฿{formatPrice(price.sell)}
          </Text>
        </View>
      </View>
    );
  };

  const renderSectionHeader = (date: string) => (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>📅 {date}</Text>
    </View>
  );

  if (priceHistory.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="📋"
          title="ยังไม่มีประวัติราคา"
          message="ประวัติราคาจะเริ่มบันทึกเมื่อแอปดึงข้อมูลราคาทองสำเร็จ"
        />
      </View>
    );
  }

  // Flatten grouped data with section headers
  const flatData: { type: 'header' | 'item'; date?: string; entry?: PriceHistoryEntry; key: string }[] = [];
  groupedHistory.forEach(([date, entries]) => {
    flatData.push({ type: 'header', date, key: `header-${date}` });
    entries.forEach((entry) => {
      flatData.push({ type: 'item', entry, key: entry.id });
    });
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GoldTypeSelector selected={goldType} onSelect={setGoldType} />

      <Text style={[styles.countText, { color: colors.textMuted }]}>
        ทั้งหมด {priceHistory.length} รายการ
      </Text>

      <FlatList
        data={flatData}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => {
          if (item.type === 'header' && item.date) {
            return renderSectionHeader(item.date);
          }
          if (item.type === 'item' && item.entry) {
            return renderItem({ item: item.entry });
          }
          return null;
        }}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  countText: {
    fontSize: 12,
    textAlign: 'right',
    marginRight: 16,
    marginBottom: 4,
  },
  listContent: {
    paddingBottom: 20,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 3,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  timeColumn: {
    flex: 1.2,
  },
  timeText: {
    fontSize: 12,
  },
  priceColumn: {
    flex: 1,
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  priceText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
