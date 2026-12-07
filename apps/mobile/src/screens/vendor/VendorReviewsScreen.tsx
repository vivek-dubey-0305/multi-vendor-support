import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/FeedbackStates';
import { RatingStars } from '../../components/RatingStars';
import { ReviewCard } from '../../components/ReviewCard';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { getApiErrorMessage } from '../../services/api';
import { vendorDashboardApi } from '../../services/endpoints';
import { useAppDispatch } from '../../store';
import { clearVendorReviewDot } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { ReviewsResponse } from '../../types';

export function VendorReviewsScreen() {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const [data, setData] = useState<ReviewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadReviews = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const res = await vendorDashboardApi.getReviews(1, 50);
      setData(res);
      dispatch(clearVendorReviewDot(res.totalReviews ?? res.items.length));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadReviews();
    }, [loadReviews]),
  );

  const total = data?.totalReviews || 0;
  const avg = data?.averageRating || 0;

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Customer Reviews</Text>
      </View>

      {loading ? (
        <View style={styles.pad}>
          <LoadingSkeleton count={3} />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadReviews()} />
      ) : (
        <FlatList
          data={data?.items || []}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.pad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadReviews(true);
              }}
            />
          }
          ListHeaderComponent={
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.avgBox}>
                <Text style={[styles.avgNum, { color: colors.text }]}>
                  {avg.toFixed(1)}
                </Text>
                <RatingStars rating={avg} size={16} />
                <Text style={[styles.totalText, { color: colors.textSecondary }]}>
                  {total} total reviews
                </Text>
              </View>

              <View style={styles.bars}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = data?.breakdown?.[String(star)] || 0;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <View key={star} style={styles.barRow}>
                      <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                        {star}★
                      </Text>
                      <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
                        <View
                          style={[
                            styles.fill,
                            { backgroundColor: colors.warning, width: `${pct}%` },
                          ]}
                        />
                      </View>
                      <Text style={[styles.barCount, { color: colors.textMuted }]}>
                        {count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          }
          renderItem={({ item }) => <ReviewCard review={item} />}
          ListEmptyComponent={
            <EmptyState
              title="No reviews yet"
              subtitle="Completed bookings will allow customers to leave reviews here."
            />
          }
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  title: { ...typography.h2 },
  pad: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  summaryCard: {
    flexDirection: 'row',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
    gap: 16,
    alignItems: 'center',
  },
  avgBox: { alignItems: 'center', gap: 4, minWidth: 96 },
  avgNum: { fontSize: 34, fontWeight: '800' },
  totalText: { ...typography.caption },
  bars: { flex: 1, gap: 5 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  barLabel: { ...typography.caption, width: 22, fontWeight: '600' },
  track: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  barCount: { ...typography.caption, width: 22, textAlign: 'right' },
});
