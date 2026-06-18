/**
 * Add-task modal (criterion 8: modal navigation type).
 * Presented modally from the FAB on the tasks screen.
 */
import { ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTaskStore } from '@/store/taskStore';
import { useNetwork } from '@/hooks/useNetwork';
import { TaskForm } from '@/components/TaskForm';
import { scheduleTaskReminder } from '@/services/notifications';
import { NewTaskInput } from '@/constants/types';
import { colors, spacing } from '@/constants/theme';

export default function AddTaskModal() {
  const router = useRouter();
  const { isOnline } = useNetwork();
  const { addTask } = useTaskStore();

  const handleSubmit = async (input: NewTaskInput) => {
    try {
      await addTask(input, isOnline);

      // Schedule a local reminder if a future due date was set.
      if (input.due_date) {
        // Reminder is keyed loosely; on a real backend you'd use the new id.
        await scheduleTaskReminder(`new-${Date.now()}`, input.title, new Date(input.due_date));
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      // The store already set a user-facing error; keep the modal open so the
      // user can retry without losing what they typed.
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TaskForm submitLabel="Add task" onSubmit={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
});
