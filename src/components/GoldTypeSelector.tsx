import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { GoldType, GOLD_TYPE_LABELS } from '../types/gold';

interface GoldTypeSelectorProps {
  selected: GoldType;
  onSelect: (type: GoldType) => void;
}

export default function GoldTypeSelector({ selected, onSelect }: GoldTypeSelectorProps) {
  const { colors } = useTheme();
  const types: GoldType[] = ['goldBar', 'goldOrnament'];

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
      {types.map((type) => {
        const isSelected = selected === type;
        return (
          <TouchableOpacity
            key={type}
            style={[
              styles.button,
              isSelected && { backgroundColor: colors.primary },
            ]}
            onPress={() => onSelect(type)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.label,
                { color: isSelected ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              {GOLD_TYPE_LABELS[type]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
    margin: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
