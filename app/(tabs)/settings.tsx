/**
 * Settings screen — account info, notification toggle, and sign out.
 * Requesting notification permission here is the explicit, user-initiated
 * permission flow (criterion 6).
 */
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '@/store/authStore';
import { useTaskStore } from '@/store/taskStore';
import { requestNotificationPermission } from '@/services/notifications';
import { getTaskStats } from '@/utils/taskUtils';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function SettingsScreen() {
  const { user, signOut } = useAuthStore();
  const { tasks } = useTaskStore();
  const [notificationsOn, setNotificationsOn] = useState(false);
  const stats = getTaskStats(tasks);

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Notifications blocked',
          'Enable notifications for ZenTask in your device settings to get reminders.',
        );
        setNotificationsOn(false);
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setNotificationsOn(value);
  };

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Signed in as</Text>
          <Text style={styles.cardValue}>{user?.email ?? '—'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Your progress</Text>
        <View style={styles.statsRow}>
          <Stat value={stats.total} label="Total" />
          <Stat value={stats.active} label="Active" />
          <Stat value={stats.completed} label="Done" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={[styles.card, styles.rowBetween]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardValue}>Reminders</Text>
            <Text style={styles.cardLabel}>Get notified when tasks are due</Text>
          </View>
          <Switch
            value={notificationsOn}
            onValueChange={handleToggleNotifications}
            trackColor={{ true: colors.accent, false: colors.border }}
            thumbColor={colors.textPrimary}
          />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.signOut, pressed && styles.signOutPressed]}
        onPress={handleSignOut}
      >
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  title: { ...typography.title, color: colors.textPrimary },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.sm },
  sectionLabel: { ...typography.label, color: colors.textMuted, textTransform: 'uppercase' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center' },
  cardLabel: { ...typography.caption, color: colors.textMuted },
  cardValue: { ...typography.body, color: colors.textPrimary },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { ...typography.title, color: colors.accent },
  statLabel: { ...typography.caption, color: colors.textMuted },
  signOut: {
    margin: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: 'center',
  },
  signOutPressed: { backgroundColor: colors.surfaceAlt },
  signOutText: { ...typography.heading, color: colors.danger },
});
