/**
 * Reusable task form (add + edit).
 *
 * Uses simple due-date presets instead of a heavy date-picker dependency —
 * fewer moving parts, and "Today / Tomorrow / Next week" is what people
 * actually pick. Validation runs on submit (criterion 14).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NewTaskInput, Priority, Task } from '@/constants/types';
import { colors, radius, spacing, typography } from '@/constants/theme';
import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validateDescription,
  validateTaskTitle,
} from '@/utils/validation';

interface Props {
  initial?: Task;
  submitLabel?: string;
  onSubmit: (input: NewTaskInput) => void;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

type DuePreset = 'none' | 'today' | 'tomorrow' | 'week';

function presetToISO(preset: DuePreset): string | null {
  if (preset === 'none') return null;
  const d = new Date();
  d.setHours(18, 0, 0, 0); // default reminder time: 6pm
  if (preset === 'tomorrow') d.setDate(d.getDate() + 1);
  if (preset === 'week') d.setDate(d.getDate() + 7);
  return d.toISOString();
}

export function TaskForm({ initial, submitLabel = 'Save task', onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [duePreset, setDuePreset] = useState<DuePreset>(initial?.due_date ? 'today' : 'none');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const titleResult = validateTaskTitle(title);
    if (!titleResult.valid) {
      setError(titleResult.error);
      return;
    }
    const descResult = validateDescription(description);
    if (!descResult.valid) {
      setError(descResult.error);
      return;
    }
    setError(null);
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      // Editing keeps the original date unless the user changed the preset.
      due_date: initial && duePreset === 'today' ? initial.due_date : presetToISO(duePreset),
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        placeholder="What needs doing?"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
        maxLength={TITLE_MAX_LENGTH}
        autoFocus={!initial}
      />

      <Text style={styles.label}>Notes (optional)</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Add details…"
        placeholderTextColor={colors.textMuted}
        value={description}
        onChangeText={setDescription}
        maxLength={DESCRIPTION_MAX_LENGTH}
        multiline
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.row}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            onPress={() => setPriority(p)}
            style={[styles.chip, priority === p && styles.chipActive]}
          >
            <Text style={[styles.chipText, priority === p && styles.chipTextActive]}>
              {p[0].toUpperCase() + p.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Due</Text>
      <View style={styles.row}>
        {(['none', 'today', 'tomorrow', 'week'] as DuePreset[]).map((d) => (
          <Pressable
            key={d}
            onPress={() => setDuePreset(d)}
            style={[styles.chip, duePreset === d && styles.chipActive]}
          >
            <Text style={[styles.chipText, duePreset === d && styles.chipTextActive]}>
              {d === 'none' ? 'No date' : d === 'week' ? 'Next week' : d[0].toUpperCase() + d.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}
        onPress={handleSubmit}
      >
        <Text style={styles.submitText}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: { ...typography.label, color: colors.textSecondary, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { ...typography.label, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },
  error: { ...typography.caption, color: colors.danger, marginTop: spacing.xs },
  submit: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  submitPressed: { backgroundColor: colors.accentDark },
  submitText: { ...typography.heading, color: colors.textPrimary },
});
