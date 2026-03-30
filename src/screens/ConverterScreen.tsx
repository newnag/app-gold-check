import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useGoldStore } from '../store/goldStore';
import { WeightUnit, WEIGHT_UNIT_LABELS, GoldType } from '../types/gold';
import { convertWeight, BAHT_GOLD_TO_GRAM, TROY_OUNCE_TO_GRAM } from '../utils/converter';
import { formatPrice } from '../utils/formatter';
import GoldTypeSelector from '../components/GoldTypeSelector';

export default function ConverterScreen() {
  const { colors } = useTheme();
  const { currentPrice } = useGoldStore();
  const [goldType, setGoldType] = useState<GoldType>('goldBar');
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState<WeightUnit>('bahtGold');

  const numericAmount = parseFloat(amount) || 0;

  const conversions = useMemo(() => {
    const units: WeightUnit[] = ['bahtGold', 'gram', 'troyOunce'];
    return units
      .filter((u) => u !== fromUnit)
      .map((toUnit) => ({
        unit: toUnit,
        label: WEIGHT_UNIT_LABELS[toUnit],
        value: convertWeight(numericAmount, fromUnit, toUnit),
      }));
  }, [numericAmount, fromUnit]);

  const priceValue = useMemo(() => {
    if (!currentPrice || numericAmount <= 0) return null;
    const price = goldType === 'goldBar' ? currentPrice.goldBar : currentPrice.goldOrnament;

    // Convert to bahtGold first
    const bahtGoldAmount = convertWeight(numericAmount, fromUnit, 'bahtGold');

    return {
      buyValue: bahtGoldAmount * price.buy,
      sellValue: bahtGoldAmount * price.sell,
    };
  }, [numericAmount, fromUnit, goldType, currentPrice]);

  const unitOptions: WeightUnit[] = ['bahtGold', 'gram', 'troyOunce'];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <GoldTypeSelector selected={goldType} onSelect={setGoldType} />

      {/* Input Section */}
      <View style={[styles.inputCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🔢 จำนวน</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceVariant, color: colors.text, borderColor: colors.border }]}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="ใส่จำนวน"
          placeholderTextColor={colors.placeholder}
        />

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>📏 หน่วย</Text>
        <View style={styles.unitContainer}>
          {unitOptions.map((unit) => (
            <TouchableOpacity
              key={unit}
              style={[
                styles.unitButton,
                {
                  backgroundColor: fromUnit === unit ? colors.primary : colors.surfaceVariant,
                  borderColor: fromUnit === unit ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFromUnit(unit)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.unitLabel,
                  { color: fromUnit === unit ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {WEIGHT_UNIT_LABELS[unit]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Weight Conversion Results */}
      <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>⚖️ แปลงน้ำหนัก</Text>
        <View style={styles.conversionHeader}>
          <Text style={[styles.fromText, { color: colors.primary }]}>
            {numericAmount.toLocaleString('th-TH', { maximumFractionDigits: 4 })} {WEIGHT_UNIT_LABELS[fromUnit]}
          </Text>
        </View>
        {conversions.map(({ unit, label, value }) => (
          <View key={unit} style={[styles.conversionRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.convLabel, { color: colors.textSecondary }]}>{label}</Text>
            <Text style={[styles.convValue, { color: colors.text }]}>
              {value.toLocaleString('th-TH', { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
            </Text>
          </View>
        ))}
      </View>

      {/* Value Calculation */}
      {priceValue && (
        <View style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>💰 มูลค่า (บาท)</Text>
          <View style={[styles.conversionRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.convLabel, { color: colors.textSecondary }]}>มูลค่ารับซื้อ</Text>
            <Text style={[styles.convValue, { color: colors.buy }]}>
              ฿{formatPrice(priceValue.buyValue)}
            </Text>
          </View>
          <View style={[styles.conversionRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.convLabel, { color: colors.textSecondary }]}>มูลค่าขายออก</Text>
            <Text style={[styles.convValue, { color: colors.sell }]}>
              ฿{formatPrice(priceValue.sellValue)}
            </Text>
          </View>
        </View>
      )}

      {/* Reference */}
      <View style={[styles.refCard, { backgroundColor: colors.surfaceVariant }]}>
        <Text style={[styles.refTitle, { color: colors.text }]}>📖 อ้างอิง</Text>
        <Text style={[styles.refText, { color: colors.textSecondary }]}>
          1 บาททอง = {BAHT_GOLD_TO_GRAM} กรัม
        </Text>
        <Text style={[styles.refText, { color: colors.textSecondary }]}>
          1 ออนซ์ทรอย = {TROY_OUNCE_TO_GRAM} กรัม
        </Text>
        <Text style={[styles.refText, { color: colors.textSecondary }]}>
          1 บาททอง = {(BAHT_GOLD_TO_GRAM / TROY_OUNCE_TO_GRAM).toFixed(4)} ออนซ์ทรอย
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inputCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    fontSize: 24,
    fontWeight: '700',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
  },
  unitContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  unitLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  conversionHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  fromText: {
    fontSize: 18,
    fontWeight: '700',
  },
  conversionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
  },
  convLabel: {
    fontSize: 14,
  },
  convValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  refCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    marginBottom: 24,
    padding: 16,
    borderRadius: 14,
  },
  refTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  refText: {
    fontSize: 13,
    lineHeight: 22,
  },
});
