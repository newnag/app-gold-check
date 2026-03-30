import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeProvider';
import { useAlertStore } from '../store/alertStore';
import {
  GoldType,
  PriceDirection,
  AlertCondition,
  GOLD_TYPE_LABELS,
  PRICE_DIRECTION_LABELS,
  ALERT_CONDITION_LABELS,
} from '../types/gold';
import { RootStackParamList } from '../navigation/AppNavigator';

export default function AlertFormScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const { addAlert } = useAlertStore();

  const [goldType, setGoldType] = useState<GoldType>('goldBar');
  const [priceDirection, setPriceDirection] = useState<PriceDirection>('sell');
  const [condition, setCondition] = useState<AlertCondition>('gte');
  const [targetPrice, setTargetPrice] = useState('');

  const handleSave = async () => {
    const price = parseFloat(targetPrice.replace(/,/g, ''));
    if (isNaN(price) || price <= 0) {
      Alert.alert('ข้อผิดพลาด', 'กรุณาใส่ราคาเป้าหมายที่ถูกต้อง');
      return;
    }

    await addAlert({
      goldType,
      priceDirection,
      condition,
      targetPrice: price,
    });

    navigation.goBack();
  };

  const goldTypes: GoldType[] = ['goldBar', 'goldOrnament'];
  const directions: PriceDirection[] = ['buy', 'sell'];
  const conditions: AlertCondition[] = ['gte', 'lte'];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Gold Type */}
      <Text style={[styles.label, { color: colors.text }]}>ประเภททอง</Text>
      <View style={styles.optionContainer}>
        {goldTypes.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.optionButton,
              {
                backgroundColor: goldType === type ? colors.primary : colors.surfaceVariant,
                borderColor: goldType === type ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setGoldType(type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.optionIcon]}>{type === 'goldBar' ? '🪙' : '💍'}</Text>
            <Text
              style={[
                styles.optionLabel,
                { color: goldType === type ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              {GOLD_TYPE_LABELS[type]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Price Direction */}
      <Text style={[styles.label, { color: colors.text }]}>ราคา</Text>
      <View style={styles.optionContainer}>
        {directions.map((dir) => (
          <TouchableOpacity
            key={dir}
            style={[
              styles.optionButton,
              {
                backgroundColor: priceDirection === dir ? colors.primary : colors.surfaceVariant,
                borderColor: priceDirection === dir ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setPriceDirection(dir)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionLabel,
                { color: priceDirection === dir ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              {PRICE_DIRECTION_LABELS[dir]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Condition */}
      <Text style={[styles.label, { color: colors.text }]}>เงื่อนไข</Text>
      <View style={styles.optionContainer}>
        {conditions.map((cond) => (
          <TouchableOpacity
            key={cond}
            style={[
              styles.conditionButton,
              {
                backgroundColor: condition === cond ? colors.primary : colors.surfaceVariant,
                borderColor: condition === cond ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setCondition(cond)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.conditionSymbol,
                { color: condition === cond ? '#FFFFFF' : colors.text },
              ]}
            >
              {cond === 'gte' ? '≥' : '≤'}
            </Text>
            <Text
              style={[
                styles.conditionLabel,
                { color: condition === cond ? 'rgba(255,255,255,0.8)' : colors.textSecondary },
              ]}
            >
              {cond === 'gte' ? 'มากกว่าหรือเท่ากับ' : 'น้อยกว่าหรือเท่ากับ'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Target Price */}
      <Text style={[styles.label, { color: colors.text }]}>ราคาเป้าหมาย (บาท)</Text>
      <TextInput
        style={[
          styles.priceInput,
          { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
        ]}
        value={targetPrice}
        onChangeText={setTargetPrice}
        keyboardType="decimal-pad"
        placeholder="เช่น 70,000"
        placeholderTextColor={colors.placeholder}
      />

      {/* Summary */}
      {targetPrice && (
        <View style={[styles.summaryCard, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>📋 สรุปการแจ้งเตือน</Text>
          <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
            แจ้งเตือนเมื่อราคา{PRICE_DIRECTION_LABELS[priceDirection]}
            {GOLD_TYPE_LABELS[goldType]}{' '}
            {condition === 'gte' ? 'มากกว่าหรือเท่ากับ' : 'น้อยกว่าหรือเท่ากับ'}{' '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>
              ฿{parseFloat(targetPrice.replace(/,/g, '')).toLocaleString('th-TH') || targetPrice}
            </Text>
          </Text>
        </View>
      )}

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        onPress={handleSave}
        activeOpacity={0.7}
      >
        <Text style={styles.saveButtonText}>💾 บันทึกการแจ้งเตือน</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 10,
  },
  optionContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  optionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  conditionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  conditionSymbol: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  conditionLabel: {
    fontSize: 11,
    textAlign: 'center',
  },
  priceInput: {
    fontSize: 28,
    fontWeight: '700',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    textAlign: 'center',
  },
  summaryCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  summaryText: {
    fontSize: 14,
    lineHeight: 22,
  },
  saveButton: {
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
