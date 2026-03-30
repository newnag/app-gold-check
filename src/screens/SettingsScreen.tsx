import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { useSettingsStore } from '../store/settingsStore';
import { useAlertStore } from '../store/alertStore';
import { useGoldStore } from '../store/goldStore';
import {
  GOLD_TYPE_LABELS,
  PRICE_DIRECTION_LABELS,
  ALERT_CONDITION_LABELS,
} from '../types/gold';
import { formatPrice, formatTimestamp } from '../utils/formatter';
import { RootStackParamList } from '../navigation/AppNavigator';
import EmptyState from '../components/EmptyState';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { darkMode, toggleDarkMode, refreshInterval, setRefreshInterval } = useSettingsStore();
  const { alerts, removeAlert, toggleAlert, loadAlerts } = useAlertStore();
  const { clearHistory, priceHistory } = useGoldStore();

  React.useEffect(() => {
    loadAlerts();
  }, []);

  const handleClearHistory = () => {
    Alert.alert(
      'ล้างประวัติราคา',
      `คุณต้องการลบประวัติราคาทั้งหมด ${priceHistory.length} รายการหรือไม่?`,
      [
        { text: 'ยกเลิก', style: 'cancel' },
        { text: 'ลบทั้งหมด', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  const handleDeleteAlert = (id: string) => {
    Alert.alert('ลบการแจ้งเตือน', 'คุณต้องการลบการแจ้งเตือนนี้หรือไม่?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ลบ', style: 'destructive', onPress: () => removeAlert(id) },
    ]);
  };

  const refreshOptions = [15, 30, 60, 120];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Appearance */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>🎨 หน้าตา</Text>
      <View style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.text }]}>โหมดมืด</Text>
            <Text style={[styles.settingDesc, { color: colors.textMuted }]}>
              เปลี่ยนธีมเป็นโทนสีเข้ม
            </Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: colors.disabled, true: colors.primary + '88' }}
            thumbColor={darkMode ? colors.primary : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Refresh Interval */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>🔄 รีเฟรช</Text>
      <View style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.settingLabel, { color: colors.text, marginBottom: 12 }]}>
          อัปเดตราคาทุก
        </Text>
        <View style={styles.intervalContainer}>
          {refreshOptions.map((seconds) => (
            <TouchableOpacity
              key={seconds}
              style={[
                styles.intervalButton,
                {
                  backgroundColor: refreshInterval === seconds ? colors.primary : colors.surfaceVariant,
                  borderColor: refreshInterval === seconds ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setRefreshInterval(seconds)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.intervalLabel,
                  { color: refreshInterval === seconds ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {seconds} วินาที
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Price Alerts */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>🔔 แจ้งเตือนราคา</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AlertForm')}
          activeOpacity={0.7}
        >
          <Text style={styles.addButtonText}>+ เพิ่ม</Text>
        </TouchableOpacity>
      </View>

      {alerts.length === 0 ? (
        <View style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <EmptyState
            icon="🔔"
            title="ยังไม่มีการแจ้งเตือน"
            message="กดปุ่ม '+ เพิ่ม' เพื่อตั้งค่าแจ้งเตือนเมื่อราคาทองถึงเป้าหมาย"
          />
        </View>
      ) : (
        alerts.map((alert) => (
          <View
            key={alert.id}
            style={[
              styles.alertCard,
              {
                backgroundColor: colors.surface,
                borderColor: alert.enabled ? colors.primary + '44' : colors.border,
                opacity: alert.enabled ? 1 : 0.6,
              },
            ]}
          >
            <View style={styles.alertHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.alertTitle, { color: colors.text }]}>
                  {GOLD_TYPE_LABELS[alert.goldType]} • {PRICE_DIRECTION_LABELS[alert.priceDirection]}
                </Text>
                <Text style={[styles.alertCondition, { color: colors.primary }]}>
                  {alert.condition === 'gte' ? '≥' : '≤'} ฿{formatPrice(alert.targetPrice)}
                </Text>
                {alert.triggeredAt && (
                  <Text style={[styles.alertTriggered, { color: colors.success }]}>
                    ✅ แจ้งเตือนเมื่อ {formatTimestamp(alert.triggeredAt)}
                  </Text>
                )}
              </View>
              <Switch
                value={alert.enabled}
                onValueChange={() => toggleAlert(alert.id)}
                trackColor={{ false: colors.disabled, true: colors.primary + '88' }}
                thumbColor={alert.enabled ? colors.primary : '#f4f3f4'}
              />
            </View>
            <TouchableOpacity
              style={[styles.deleteButton, { borderColor: colors.error + '33' }]}
              onPress={() => handleDeleteAlert(alert.id)}
            >
              <Text style={[styles.deleteText, { color: colors.error }]}>🗑 ลบ</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      {/* Data Management */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>💾 ข้อมูล</Text>
      <View style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, { color: colors.text }]}>ประวัติราคาที่เก็บ</Text>
            <Text style={[styles.settingDesc, { color: colors.textMuted }]}>
              {priceHistory.length} รายการ
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.clearButton, { borderColor: colors.error + '44' }]}
            onPress={handleClearHistory}
          >
            <Text style={[styles.clearText, { color: colors.error }]}>ล้างข้อมูล</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* About */}
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ℹ️ เกี่ยวกับ</Text>
      <View style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: 40 }]}>
        <Text style={[styles.aboutText, { color: colors.textSecondary }]}>
          เช็คราคาทอง v1.0.0
        </Text>
        <Text style={[styles.aboutText, { color: colors.textMuted }]}>
          ข้อมูลราคาทองจากสมาคมค้าทองคำ{'\n'}
          (goldtraders.or.th)
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 16,
  },
  settingCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 4,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  intervalContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  intervalButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  intervalLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  addButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  alertCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  alertCondition: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },
  alertTriggered: {
    fontSize: 11,
    marginTop: 4,
  },
  deleteButton: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  aboutText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 4,
  },
});
