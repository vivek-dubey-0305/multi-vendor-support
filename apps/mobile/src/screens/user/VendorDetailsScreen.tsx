import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Star,
  Store,
  X,
} from 'lucide-react-native';
import { PrimaryButton } from '../../components/Buttons';
import { ErrorState, LoadingSkeleton } from '../../components/FeedbackStates';
import { ReviewCard } from '../../components/ReviewCard';
import { UserStackParamList } from '../../navigation/types';
import { getApiErrorMessage } from '../../services/api';
import { vendorsApi } from '../../services/endpoints';
import { CONTENT_MAX_WIDTH, radius, spacing, typography, useAppTheme } from '../../theme';
import { ReviewItem, Vendor } from '../../types';
import { formatBusinessHoursSummary } from '../../utils/formatHours';

type Props = NativeStackScreenProps<UserStackParamList, 'VendorDetails'>;

export function VendorDetailsScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { vendorId } = route.params;

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allReviewsVisible, setAllReviewsVisible] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [vData, rData] = await Promise.all([
        vendorsApi.getById(vendorId),
        vendorsApi.getReviews(vendorId, 1, 20),
      ]);
      setVendor(vData);
      setReviews(rData.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={{ padding: spacing.lg }}>
          <LoadingSkeleton count={3} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !vendor) {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
        <ErrorState message={error || 'Vendor not found'} onRetry={loadDetails} />
      </SafeAreaView>
    );
  }

  const activeServices = (vendor.services || []).filter((s) => s.isActive);
  const coverUrl = vendor.coverImage?.secure_url;
  const logoUrl = vendor.logo?.secure_url;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { maxWidth: CONTENT_MAX_WIDTH }]}>
          <View style={[styles.cover, { backgroundColor: colors.primaryDark }]}>
            {coverUrl ? (
              <Image source={{ uri: coverUrl }} style={styles.coverImg} resizeMode="cover" />
            ) : null}
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[styles.backBtn, { top: Math.max(insets.top, 12) }]}
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <View style={[styles.logoBox, { backgroundColor: colors.surface, borderColor: colors.surface }]}>
              {logoUrl ? (
                <Image source={{ uri: logoUrl }} style={styles.logoImg} />
              ) : (
                <Store size={30} color={colors.primary} />
              )}
            </View>

            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                {vendor.businessName}
              </Text>
              {vendor.verificationStatus === 'VERIFIED' ? (
                <BadgeCheck size={20} color={colors.primary} style={styles.verifiedBadge} />
              ) : null}
            </View>

            <View style={styles.ratingRow}>
              <Star size={15} color={colors.warning} fill={colors.warning} />
              <Text style={[styles.ratingVal, { color: colors.text }]}>
                {vendor.averageRating.toFixed(1)}
              </Text>
              <Text style={[styles.ratingCount, { color: colors.textSecondary }]}>
                ({vendor.totalReviews} reviews)
              </Text>
              <View style={[styles.catBadge, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.catBadgeText, { color: colors.primary }]}>
                  {vendor.category}
                </Text>
              </View>
            </View>

            {vendor.description ? (
              <View style={styles.section}>
                <Text style={[styles.secTitle, { color: colors.text }]}>About</Text>
                <Text style={[styles.desc, { color: colors.textSecondary }]}>
                  {vendor.description}
                </Text>
              </View>
            ) : null}

            <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {vendor.address || vendor.serviceArea ? (
                <View style={styles.infoRow}>
                  <MapPin size={16} color={colors.primary} />
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    {vendor.address || vendor.serviceArea}
                  </Text>
                </View>
              ) : null}
              {vendor.phone ? (
                <View style={styles.infoRow}>
                  <Phone size={16} color={colors.primary} />
                  <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    {vendor.phone}
                  </Text>
                </View>
              ) : null}
              {vendor.businessHours?.length > 0 ? (
                <View style={styles.infoRow}>
                  <Clock size={16} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    {formatBusinessHoursSummary(vendor.businessHours).map((line) => (
                      <Text key={line} style={[styles.infoText, { color: colors.textSecondary }]}>
                        {line}
                      </Text>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>

            <View style={styles.section}>
              <Text style={[styles.secTitle, { color: colors.text }]}>Services</Text>
              {activeServices.length === 0 ? (
                <Text style={[styles.desc, { color: colors.textMuted }]}>
                  No services listed yet.
                </Text>
              ) : (
                activeServices.map((svc) => (
                  <View
                    key={svc._id}
                    style={[
                      styles.serviceCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.svcName, { color: colors.text }]}>{svc.name}</Text>
                      <Text style={[styles.svcDur, { color: colors.textMuted }]}>
                        {svc.durationMinutes} mins
                      </Text>
                    </View>
                    <Text style={[styles.svcPrice, { color: colors.primary }]}>₹{svc.price}</Text>
                  </View>
                ))
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.revHeader}>
                <Text style={[styles.secTitle, { color: colors.text }]}>Customer Reviews</Text>
                {reviews.length > 0 ? (
                  <TouchableOpacity onPress={() => setAllReviewsVisible(true)}>
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
                      View All ({reviews.length})
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              {reviews.length === 0 ? (
                <Text style={[styles.desc, { color: colors.textMuted }]}>
                  No reviews yet. Be the first after your booking!
                </Text>
              ) : (
                reviews.slice(0, 2).map((rev) => <ReviewCard key={rev._id} review={rev} />)
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <PrimaryButton
          title="Book Now"
          disabled={activeServices.length === 0}
          leftIcon={<Calendar size={18} color={colors.white} />}
          onPress={() => navigation.navigate('Booking', { vendor })}
        />
      </View>

      <Modal
        visible={allReviewsVisible}
        animationType="slide"
        onRequestClose={() => setAllReviewsVisible(false)}
      >
        <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
          <View style={styles.modalHead}>
            <Text style={[styles.secTitle, { color: colors.text }]}>All Reviews</Text>
            <TouchableOpacity onPress={() => setAllReviewsVisible(false)}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
            {reviews.map((rev) => (
              <ReviewCard key={rev._id} review={rev} />
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { width: '100%', alignSelf: 'center' },
  cover: { height: 210, width: '100%' },
  coverImg: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15,23,42,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: spacing.lg },
  logoBox: {
    width: 76,
    height: 76,
    borderRadius: 20,
    borderWidth: 3,
    marginTop: -38,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImg: { width: '100%', height: '100%' },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    width: '100%',
  },
  title: { ...typography.h1, flexShrink: 1 },
  verifiedBadge: { flexShrink: 0 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  ratingVal: { ...typography.bodyMedium, fontWeight: '700' },
  ratingCount: { ...typography.caption },
  catBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  catBadgeText: { fontSize: 11, fontWeight: '700' },
  section: { marginTop: spacing.xl },
  secTitle: { ...typography.h3, marginBottom: 8 },
  desc: { ...typography.body, lineHeight: 21 },
  infoCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 10,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { ...typography.body, flex: 1 },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: 8,
  },
  svcName: { ...typography.bodyMedium, fontWeight: '600' },
  svcDur: { ...typography.caption, marginTop: 2 },
  svcPrice: { ...typography.h3 },
  revHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
});
