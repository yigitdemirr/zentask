/** Small colored pill showing a task's priority. */
import { StyleSheet, Text, View } from 'react-native';
import { Priority } from '@/constants/types';
import { colors, radius, spacing, typography } from '@/constants/theme';

const LABELS: Record<Priority, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const COLORS: Record<Priority, string> = {
  low: colors.priorityLow,
  medium: colors.priorityMedium,
  high: colors.priorityHigh,
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <View style={[styles.badge, { borderColor: COLORS[priority] }]}>
      <View style={[styles.dot, { backgroundColor: COLORS[priority] }]} />
      <Text style={[styles.text, { color: COLORS[priority] }]}>{LABELS[priority]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { ...typography.caption },
});
