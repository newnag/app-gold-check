import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useGoldStore } from '../store/goldStore';
import { useSettingsStore } from '../store/settingsStore';
import PriceCard from '../components/PriceCard';

export default function HomeScreen() {
  const { colors } = useTheme();
  const {
    currentPrice,
    previousPrice,
    isLoading,
    error,
    fetchPrice,
    loadHistory,
  } = useGoldStore();
  const refreshInterval = useSettingsStore((s) => s.refreshInterval);

  useEffect(() => {
    loadHistory();
    fetchPrice();
  }, []);

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      fetchPrice();
    }, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const onRefresh = useCallback(() => {
    fetchPrice();
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={onRefresh}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
    >
      {/* Header */}
      <View style={[styles.headerCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.headerEmoji}>🏆</Text>
        <Text style={styles.headerTitle}>ราคาทองวันนี้</Text>
        {currentPrice && (
          <Text style={styles.headerSubtitle}>
            {currentPrice.updateDate} {currentPrice.updateTime}
          </Text>
        )}
      </View>

      {/* Error */}
      {error && (
        <View style={[styles.errorBanner, { backgroundColor: colors.error + '15' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>
            ⚠️ {error}
          </Text>
        </View>
      )}

      {/* Loading initial */}
      {!currentPrice && isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            กำลังดึงข้อมูลราคาทอง...
          </Text>
        </View>
      )}

      {/* Price Cards */}
      {currentPrice && (
        <>
          <PriceCard
            goldType="goldBar"
            price={currentPrice.goldBar}
            previousPrice={previousPrice?.goldBar}
          />
          <PriceCard
            goldType="goldOrnament"
            price={currentPrice.goldOrnament}
            previousPrice={previousPrice?.goldOrnament}
          />

          {/* Spread info */}
          <View style={[styles.infoCard, { backgroundColor: colors.surfaceVariant }]}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>
              📊 สเปรดราคา
            </Text>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                ทองแท่ง (ขาย-ซื้อ)
              </Text>
              <Text style={[styles.infoValue, { color: colors.primary }]}>
                ฿{(currentPrice.goldBar.sell - currentPrice.goldBar.buy).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                ทองรูปพรรณ (ขาย-ซื้อ)
              </Text>
              <Text style={[styles.infoValue, { color: colors.primary }]}>
                ฿{(currentPrice.goldOrnament.sell - currentPrice.goldOrnament.buy).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </Text>
            </View>
          </View>

          {/* Footer note */}
          <Text style={[styles.sourceNote, { color: colors.textMuted }]}>
            ข้อมูลจากสมาคมค้าทองคำ • อัปเดตอัตโนมัติทุก {refreshInterval} วินาที
          </Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  headerCard: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  headerEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  errorBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  sourceNote: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 20,
    marginHorizontal: 16,
  },
});
