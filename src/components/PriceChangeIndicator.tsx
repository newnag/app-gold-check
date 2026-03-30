import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface PriceChangeIndicatorProps {
  current: number;
  previous: number;
}

export default function PriceChangeIndicator({ current, previous }: PriceChangeIndicatorProps) {
  const { colors } = useTheme();
  const diff = current - previous;

  if (diff === 0) {
    return (
      <Text style={[styles.text, { color: colors.unchanged }]}>—</Text>
    );
  }

  const isUp = diff > 0;
  const arrow = isUp ? '▲' : '▼';
  const color = isUp ? colors.up : colors.down;
  const sign = isUp ? '+' : '';

  return (
    <View style={styles.container}>
      <Text style={[styles.text, { color }]}>
        {arrow} {sign}{diff.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
