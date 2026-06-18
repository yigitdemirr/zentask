/**
 * Task detail / edit screen (criterion 8: dynamic route param passing).
 * Reads the :id from the URL, finds the task in the store, and lets the user
 * edit or delete it. Scheduling a reminder here ties in the notifications
 * native feature (criterion 6).
 */
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTaskStore } from '@/store/taskStore';
import { useNetwork } from '@/hooks/useNetwork';
import { TaskForm } from '@/components/TaskForm';
import { EmptyState } from '@/components/EmptyState';
import { scheduleTaskReminder } from '@/services/notifications';
import { NewTaskInput } from '@/constants/types';
import { colors, spacing, typography } from '@/constants/theme';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isOnline } = useNetwork();
  const { tasks, editTask, removeTask } = useTaskStore();

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return (
      <View style={styles.container}>
        <EmptyState emoji="🔍" title="Task not found" subtitle="It may have been deleted." />
      </View>
    );
  }

  const handleSave = async (input: NewTaskInput) => {
    await editTask(
      task.id,
      {
        title: input.title,
        description: input.description ?? null,
        priority: input.priority,
        due_date: input.due_date ?? null,
      },
      isOnline,
    );

    // (Re)schedule a reminder if the task has a future due date.
    if (input.due_date) {
      await scheduleTaskReminder(task.id, input.title, new Date(input.due_date));
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete task', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeTask(task.id, isOnline);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Edit task</Text>
      <TaskForm initial={task} submitLabel="Save changes" onSubmit={handleSave} />

      <Text style={styles.deleteLink} onPress={handleDelete}>
        Delete this task
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  heading: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.md },
  deleteLink: {
    ...typography.label,
    color: colors.danger,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
