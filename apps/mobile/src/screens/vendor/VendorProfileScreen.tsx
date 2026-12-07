import React, { useCallback, useState } from 'react';
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  Clock,
  Edit3,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from '../../components/Buttons';
import { CustomInput } from '../../components/CustomInput';
import { ErrorState, LoadingSkeleton } from '../../components/FeedbackStates';
import { ProfileHeader } from '../../components/ProfileHeader';
import { ReviewCard } from '../../components/ReviewCard';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { VendorTabParamList } from '../../navigation/types';
import { getApiErrorMessage, uploadImageToCloudinary } from '../../services/api';
import { authApi, vendorDashboardApi } from '../../services/endpoints';
import { useAppDispatch } from '../../store';
import { performLogout, setAuthUser } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import {
  BusinessHour,
  ReviewItem,
  Vendor,
} from '../../types';
import { formatBusinessHoursSummary } from '../../utils/formatHours';

type Props = BottomTabScreenProps<VendorTabParamList, 'VendorProfileTab'>;

export function VendorProfileScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [recentReviews, setRecentReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [editModal, setEditModal] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [saving, setSaving] = useState(false);

  const [serviceModal, setServiceModal] = useState(false);
  const [svcName, setSvcName] = useState('');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcDuration, setSvcDuration] = useState('60');

  const [hoursModal, setHoursModal] = useState(false);
  const [editableHours, setEditableHours] = useState<BusinessHour[]>([]);

  const loadData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    setError('');
    try {
      const [v, rev] = await Promise.all([
        vendorDashboardApi.getProfile(),
        vendorDashboardApi.getReviews(1, 3),
      ]);
      setVendor(v);
      setRecentReviews(rev.items);
      setOwnerName(v.owner?.name || '');
      setBusinessName(v.businessName);
      setCategory(v.category);
      setDescription(v.description || '');
      setPhone(v.phone || '');
      setAddress(v.address || '');
      setServiceArea(v.serviceArea || '');
      const defaultDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const hoursMap = new Map((v.businessHours || []).map((h) => [h.day, h]));
      setEditableHours(
        defaultDays.map(
          (day) =>
            hoursMap.get(day) || {
              day,
              open: '09:00',
              close: '21:00',
              isClosed: day === 'Sun',
            },
        ),
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleUploadImage = async (target: 'logo' | 'coverImage') => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    const asset = res.assets?.[0];
    if (!asset?.uri) return;

    try {
      const uploaded = await uploadImageToCloudinary(
        { uri: asset.uri, type: asset.type, fileName: asset.fileName },
        target === 'logo' ? 'vendor-logos' : 'vendor-covers',
      );
      await vendorDashboardApi.updateProfile({ [target]: uploaded });
      loadData(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      if (ownerName.trim()) {
        const updatedUser = await authApi.updateMe({ name: ownerName.trim() });
        dispatch(setAuthUser(updatedUser));
      }
      await vendorDashboardApi.updateProfile({
        businessName: businessName.trim(),
        category: category.trim(),
        description: description.trim(),
        phone: phone.trim(),
        address: address.trim(),
        serviceArea: serviceArea.trim(),
      });
      setEditModal(false);
      loadData(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async () => {
    if (!svcName.trim() || !svcPrice.trim()) return;
    setSaving(true);
    try {
      await vendorDashboardApi.addService({
        name: svcName.trim(),
        price: Number(svcPrice) || 0,
        durationMinutes: Number(svcDuration) || 60,
      });
      setSvcName('');
      setSvcPrice('');
      setSvcDuration('60');
      setServiceModal(false);
      loadData(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      await vendorDashboardApi.deleteService(serviceId);
      loadData(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleSaveHours = async () => {
    setSaving(true);
    try {
      await vendorDashboardApi.updateBusinessHours(editableHours);
      setHoursModal(false);
      loadData(true);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={{ padding: spacing.lg }}>
          <LoadingSkeleton count={3} />
        </View>
      </ScreenWrapper>
    );
  }

  if (error || !vendor) {
    return (
      <ScreenWrapper>
        <ErrorState message={error || 'Unable to load profile'} onRetry={() => loadData()} />
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData(true);
            }}
          />
        }
      >
        <View style={styles.topRow}>
          <Text style={[styles.screenTitle, { color: colors.text }]}>Vendor Profile</Text>
          <TouchableOpacity
            onPress={() => setEditModal(true)}
            style={[styles.editPill, { backgroundColor: colors.primaryLight }]}
          >
            <Edit3 size={14} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>Edit</Text>
          </TouchableOpacity>
        </View>

        <ProfileHeader
          businessName={vendor.businessName}
          ownerName={vendor.owner?.name}
          category={vendor.category}
          logoUrl={vendor.logo?.secure_url}
          coverUrl={vendor.coverImage?.secure_url}
          verified={vendor.verificationStatus === 'VERIFIED'}
          onEditLogo={() => handleUploadImage('logo')}
          onEditCover={() => handleUploadImage('coverImage')}
        />

        <View style={[styles.statsRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: colors.text }]}>{vendor.totalReviews}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Reviews</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: colors.text }]}>
              ★ {vendor.averageRating.toFixed(1)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Rating</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.statBox}>
            <Text style={[styles.statVal, { color: colors.text }]} numberOfLines={1}>
              {vendor.serviceArea || 'Local'}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Area</Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.secTitle, { color: colors.text }]}>About Business</Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            {vendor.description || 'Add a description so customers know about your business.'}
          </Text>

          <View style={styles.infoList}>
            <View style={styles.infoRow}>
              <Mail size={15} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                {vendor.email || vendor.owner?.email}
              </Text>
            </View>
            {vendor.phone ? (
              <View style={styles.infoRow}>
                <Phone size={15} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>{vendor.phone}</Text>
              </View>
            ) : null}
            {vendor.address ? (
              <View style={styles.infoRow}>
                <MapPin size={15} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>{vendor.address}</Text>
              </View>
            ) : null}
            <View style={styles.infoRow}>
              <Clock size={15} color={colors.primary} />
              <View style={{ flex: 1 }}>
                {formatBusinessHoursSummary(vendor.businessHours).map((line) => (
                  <Text key={line} style={[styles.infoText, { color: colors.textSecondary }]}>
                    {line}
                  </Text>
                ))}
              </View>
              <TouchableOpacity onPress={() => setHoursModal(true)}>
                <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>
                  Edit Hours
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.secHeader}>
            <Text style={[styles.secTitle, { color: colors.text }]}>Services</Text>
            <TouchableOpacity onPress={() => setServiceModal(true)} style={styles.addBtn}>
              <Plus size={16} color={colors.primary} />
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>Add</Text>
            </TouchableOpacity>
          </View>

          {vendor.services.length === 0 ? (
            <Text style={[styles.body, { color: colors.textMuted }]}>
              No services added yet. Add at least one service for bookings.
            </Text>
          ) : (
            vendor.services.map((svc) => (
              <View key={svc._id} style={[styles.svcRow, { borderTopColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.svcName, { color: colors.text }]}>{svc.name}</Text>
                  <Text style={[styles.svcMeta, { color: colors.textMuted }]}>
                    ₹{svc.price} • {svc.durationMinutes} mins
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteService(svc._id)}>
                  <Trash2 size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={styles.secHeader}>
          <Text style={[styles.secTitle, { color: colors.text }]}>Customer Reviews</Text>
          <TouchableOpacity onPress={() => navigation.navigate('VendorReviewsTab')}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>
              View All ({vendor.totalReviews}) →
            </Text>
          </TouchableOpacity>
        </View>
        {recentReviews.length === 0 ? (
          <Text style={[styles.body, { color: colors.textMuted, marginBottom: spacing.lg }]}>
            No customer reviews yet.
          </Text>
        ) : (
          recentReviews.map((r) => <ReviewCard key={r._id} review={r} />)
        )}

        <SecondaryButton
          title="Logout"
          leftIcon={<LogOut size={18} color={colors.error} />}
          onPress={() => dispatch(performLogout())}
          style={{ marginTop: spacing.lg }}
        />
      </ScrollView>

      <Modal visible={editModal} animationType="slide" onRequestClose={() => setEditModal(false)}>
        <ScreenWrapper keyboardAware edges={['top', 'bottom', 'left', 'right']}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <Text style={[styles.screenTitle, { color: colors.text, marginBottom: spacing.lg }]}>
              Edit Vendor Profile
            </Text>
            <CustomInput label="Your Name" value={ownerName} onChangeText={setOwnerName} />
            <CustomInput
              label="Business / Organization Name"
              value={businessName}
              onChangeText={setBusinessName}
            />
            <CustomInput label="Category" value={category} onChangeText={setCategory} />
            <CustomInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <CustomInput label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <CustomInput label="Address" value={address} onChangeText={setAddress} />
            <CustomInput label="Service Area / City" value={serviceArea} onChangeText={setServiceArea} />
            <View style={styles.modalActions}>
              <SecondaryButton title="Cancel" onPress={() => setEditModal(false)} style={{ flex: 1 }} />
              <PrimaryButton title="Save" loading={saving} onPress={handleSaveProfile} style={{ flex: 1 }} />
            </View>
          </ScrollView>
        </ScreenWrapper>
      </Modal>

      <Modal visible={serviceModal} transparent animationType="slide" onRequestClose={() => setServiceModal(false)}>
        <View style={styles.overlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.secTitle, { color: colors.text, marginBottom: 12 }]}>Add Service</Text>
            <CustomInput label="Service Name" value={svcName} onChangeText={setSvcName} placeholder="e.g. Signature Haircut" />
            <CustomInput label="Price (₹)" value={svcPrice} onChangeText={setSvcPrice} keyboardType="numeric" placeholder="299" />
            <CustomInput label="Duration (mins)" value={svcDuration} onChangeText={setSvcDuration} keyboardType="numeric" placeholder="60" />
            <View style={styles.modalActions}>
              <SecondaryButton title="Cancel" onPress={() => setServiceModal(false)} style={{ flex: 1 }} />
              <PrimaryButton title="Add Service" loading={saving} onPress={handleAddService} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={hoursModal} animationType="slide" onRequestClose={() => setHoursModal(false)}>
        <ScreenWrapper keyboardAware edges={['top', 'bottom', 'left', 'right']}>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            <Text style={[styles.screenTitle, { color: colors.text, marginBottom: spacing.md }]}>
              Operating Hours (24h HH:mm)
            </Text>
            {editableHours.map((item, idx) => (
              <View
                key={item.day}
                style={[styles.hourCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={styles.hourTop}>
                  <Text style={[styles.svcName, { color: colors.text }]}>{item.day}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      const next = [...editableHours];
                      next[idx] = { ...item, isClosed: !item.isClosed };
                      setEditableHours(next);
                    }}
                    style={[
                      styles.dayToggle,
                      {
                        backgroundColor: item.isClosed
                          ? colors.errorLight
                          : colors.successLight,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: item.isClosed ? colors.error : colors.success,
                      }}
                    >
                      {item.isClosed ? 'Closed' : 'Open'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {!item.isClosed ? (
                  <View style={styles.hourInputs}>
                    <CustomInput
                      label="Open"
                      value={item.open}
                      onChangeText={(val) => {
                        const next = [...editableHours];
                        next[idx] = { ...item, open: val };
                        setEditableHours(next);
                      }}
                      placeholder="09:00"
                      containerStyle={{ flex: 1, marginBottom: 0 }}
                    />
                    <CustomInput
                      label="Close"
                      value={item.close}
                      onChangeText={(val) => {
                        const next = [...editableHours];
                        next[idx] = { ...item, close: val };
                        setEditableHours(next);
                      }}
                      placeholder="21:00"
                      containerStyle={{ flex: 1, marginBottom: 0 }}
                    />
                  </View>
                ) : null}
              </View>
            ))}

            <View style={styles.modalActions}>
              <SecondaryButton title="Cancel" onPress={() => setHoursModal(false)} style={{ flex: 1 }} />
              <PrimaryButton title="Save Hours" loading={saving} onPress={handleSaveHours} style={{ flex: 1 }} />
            </View>
          </ScrollView>
        </ScreenWrapper>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  screenTitle: { ...typography.h2 },
  editPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: 14,
    marginBottom: spacing.lg,
  },
  statBox: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
  statVal: { ...typography.h3 },
  statLabel: { ...typography.caption, marginTop: 2 },
  divider: { width: 1 },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secTitle: { ...typography.h3 },
  body: { ...typography.body, lineHeight: 20, marginTop: 4 },
  infoList: { marginTop: 12, gap: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { ...typography.body, flex: 1 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  svcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  svcName: { ...typography.bodyMedium, fontWeight: '600' },
  svcMeta: { ...typography.caption, marginTop: 2 },
  modalScroll: { padding: spacing.lg },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: radius.lg, padding: 20 },
  hourCard: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  hourTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayToggle: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full },
  hourInputs: { flexDirection: 'row', gap: 10, marginTop: 10 },
});
