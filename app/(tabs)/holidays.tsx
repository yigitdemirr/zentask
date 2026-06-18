/**
 * Holidays screen (extended criterion C: external API).
 *
 * Fetches upcoming public holidays so the user can plan tasks around days off.
 * Demonstrates the full async lifecycle: loading -> success / error, with a
 * retry, plus 429 rate-limit handling from the service layer.
 */
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ApiError,
  fetchUpcomingHolidays,
  SUPPORTED_COUNTRIES,
} from '@/services/holidayService';
import { PublicHoliday } from '@/constants/types';
import { useNetwork } from '@/hooks/useNetwork';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { EmptyState } from '@/components/EmptyState';
import { formatDate } from '@/utils/formatDate';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function HolidaysScreen() {
  const { isOnline } = useNetwork();
  const [country, setCountry] = useState('PL');
  const [holidays, setHolidays] = useState<PublicHoliday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHolidays = useCallback(async () => {
    if (!isOnline) {
      setError('You are offline. Connect to see upcoming holidays.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpcomingHolidays(country);
      setHolidays(data);
    } catch (err) {
      // Friendly, specific messages (including rate-limit) come from ApiError.
      setError(err instanceof ApiError ? err.message : 'Could not load holidays.');
    } finally {
      setLoading(false);
    }
  }, [country, isOnline]);

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Upcoming holidays</Text>
        <Text style={styles.subtitle}>Plan your tasks around days off</Text>
      </View>

      <View style={styles.countryRow}>
        {SUPPORTED_COUNTRIES.map((c) => (
          <Pressable
            key={c.code}
            onPress={() => setCountry(c.code)}
            style={[styles.chip, country === c.code && styles.chipActive]}
          >
            <Text style={[styles.chipText, country === c.code && styles.chipTextActive]}>
              {c.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <LoadingView message="Fetching holidays…" />
      ) : error ? (
        <ErrorView message={error} onRetry={loadHolidays} />
      ) : (
        <FlatList
          data={holidays}
          keyExtractor={(item) => `${item.date}-${item.name}`}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.dateBox}>
                <Text style={styles.dateText}>{formatDate(item.date)}</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.holidayName}>{item.localName}</Text>
                {item.localName !== item.name ? (
                  <Text style={styles.holidaySub}>{item.name}</Text>
                ) : null}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <EmptyState emoji="🏖️" title="No upcoming holidays found" />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { ...typography.title, color: colors.textPrimary },
  subtitle: { ...typography.body, color: colors.textMuted },
  countryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { ...typography.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.textPrimary },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  dateText: { ...typography.caption, color: colors.accent },
  cardBody: { flex: 1 },
  holidayName: { ...typography.body, color: colors.textPrimary },
  holidaySub: { ...typography.caption, color: colors.textMuted },
});
