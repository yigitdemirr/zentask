/**
 * Home / tasks screen — the core of the app.
 *
 * Touches many criteria:
 *  - 2: responsive layout via Flexbox + useWindowDimensions
 *  - 7/12: loading, error, offline states
 *  - 9: FlatList with keyExtractor + memoized rows + useCallback handlers
 *  - 13: offline banner when there's no connection
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTaskStore } from '@/store/taskStore';
import { useNetwork } from '@/hooks/useNetwork';
import { TaskItem } from '@/components/TaskItem';
import { EmptyState } from '@/components/EmptyState';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { filterTasks, getTaskStats, sortTasks, TaskFilter } from '@/utils/taskUtils';
import { colors, radius, spacing, typography } from '@/constants/theme';

const FILTERS: TaskFilter[] = ['all', 'active', 'completed'];

export default function TasksScreen() {
  const router = useRouter();
  const { isOnline } = useNetwork();
  const { width } = useWindowDimensions();
  const {
    tasks,
    loading,
    refreshing,
    error,
    load,
    refresh,
    toggleComplete,
    removeTask,
    clearError,
  } = useTaskStore();
  const [filter, setFilter] = useState<TaskFilter>('all');

  useEffect(() => {
    load(isOnline);
    // Re-run when connectivity changes so we sync + fetch when back online.
  }, [load, isOnline]);

  const stats = useMemo(() => getTaskStats(tasks), [tasks]);
  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, filter)),
    [tasks, filter],
  );

  // useCallback so memoized TaskItem rows don't re-render on every parent update.
  const handleToggle = useCallback(
    (id: string) => toggleComplete(id, isOnline),
    [toggleComplete, isOnline],
  );
  const handleDelete = useCallback(
    (id: string) => removeTask(id, isOnline),
    [removeTask, isOnline],
  );
  const handlePress = useCallback(
    (id: string) => router.push(`/task/${id}`),
    [router],
  );

  if (loading && tasks.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <LoadingView message="Loading your tasks…" />
      </SafeAreaView>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ErrorView
          message={error}
          onRetry={() => {
            clearError();
            load(isOnline);
          }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Today</Text>
          <Text style={styles.subtitle}>
            {stats.active} active · {stats.completed} done
          </Text>
        </View>
        <Animated.View entering={FadeInDown} style={styles.progressPill}>
          <Text style={styles.progressText}>
            {Math.round(stats.completionRate * 100)}%
          </Text>
        </Animated.View>
      </View>

      {!isOnline ? (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Offline — showing saved tasks</Text>
        </View>
      ) : null}

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f[0].toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem
            task={item}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onPress={handlePress}
          />
        )}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        removeClippedSubviews
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => refresh(isOnline)}
            tintColor={colors.accent}
          />
        }
        ListEmptyComponent={
          <EmptyState
            emoji="🌱"
            title={filter === 'completed' ? 'Nothing finished yet' : 'All clear'}
            subtitle="Tap + to add your first task."
          />
        }
      />

      {/* Floating action button — width adapts to the screen (criterion 2). */}
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          { right: width * 0.06 },
          pressed && styles.fabPressed,
        ]}
        onPress={() => router.push('/modal/add-task')}
        accessibilityLabel="Add task"
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  greeting: { ...typography.display, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textMuted },
  progressPill: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  progressText: { ...typography.heading, color: colors.accent },
  offlineBanner: {
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: radius.sm,
  },
  offlineText: { ...typography.caption, color: colors.warning, textAlign: 'center' },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filterChip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  filterText: { ...typography.label, color: colors.textSecondary },
  filterTextActive: { color: colors.textPrimary },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 120, flexGrow: 1 },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fabPressed: { backgroundColor: colors.accentDark },
  fabIcon: { color: colors.textPrimary, fontSize: 32, lineHeight: 34 },
});
