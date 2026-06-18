/**
 * A single task row.
 *
 * Covers several criteria at once:
 *  - extended D: swipe-left-to-delete gesture (Gesture Handler), fade/slide
 *    entry animation (Reanimated), haptic feedback on complete/delete.
 *  - criterion 9: wrapped in React.memo so the list doesn't re-render every
 *    row when one task changes.
 */
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  Layout,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Task } from '@/constants/types';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { describeDueDate, isOverdue } from '@/utils/formatDate';
import { PriorityBadge } from './PriorityBadge';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onPress: (id: string) => void;
  onDelete: (id: string) => void;
}

const SWIPE_THRESHOLD = -96;

function TaskItemComponent({ task, onToggle, onPress, onDelete }: Props) {
  const translateX = useSharedValue(0);

  const handleDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onDelete(task.id);
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(task.id);
  };

  // Pan gesture: drag left to reveal/confirm delete.
  const pan = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((e) => {
      // Only allow swiping left (negative), clamp the rightward drift.
      translateX.value = Math.min(0, e.translationX);
    })
    .onEnd(() => {
      if (translateX.value < SWIPE_THRESHOLD) {
        translateX.value = withTiming(-500, { duration: 180 });
        runOnJS(handleDelete)();
      } else {
        translateX.value = withTiming(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const overdue = isOverdue(task.due_date) && !task.completed;

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      layout={Layout.springify()}
      style={styles.wrapper}
    >
      {/* Red layer revealed underneath while swiping. */}
      <View style={styles.deleteLayer}>
        <Text style={styles.deleteText}>Delete</Text>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, cardStyle]}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.completed }}
            hitSlop={8}
            onPress={handleToggle}
            style={[styles.checkbox, task.completed && styles.checkboxChecked]}
          >
            {task.completed ? <Text style={styles.check}>✓</Text> : null}
          </Pressable>

          <Pressable style={styles.body} onPress={() => onPress(task.id)}>
            <Text
              style={[styles.title, task.completed && styles.titleDone]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
            <View style={styles.metaRow}>
              <PriorityBadge priority={task.priority} />
              <Text style={[styles.due, overdue && styles.dueOverdue]}>
                {describeDueDate(task.due_date)}
              </Text>
              {task.sync_status === 'pending' ? (
                <Text style={styles.pending}>• not synced</Text>
              ) : null}
            </View>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.sm },
  deleteLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.danger,
    borderRadius: radius.md,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: spacing.lg,
  },
  deleteText: { ...typography.label, color: colors.textPrimary },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.accent },
  check: { color: colors.textPrimary, fontWeight: '800', fontSize: 15 },
  body: { flex: 1, gap: spacing.xs },
  title: { ...typography.body, color: colors.textPrimary },
  titleDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  due: { ...typography.caption, color: colors.textMuted },
  dueOverdue: { color: colors.danger },
  pending: { ...typography.caption, color: colors.warning },
});

// Only re-render a row when its own task object or callbacks change.
export const TaskItem = memo(TaskItemComponent);
