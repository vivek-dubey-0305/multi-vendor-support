import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowUpDown, MapPin, Search, X } from 'lucide-react-native';
import { PrimaryButton } from '../../components/Buttons';
import { CategoryChip } from '../../components/CategoryChip';
import { EmptyState, ErrorState, LoadingSkeleton } from '../../components/FeedbackStates';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { VendorCard } from '../../components/VendorCard';
import { useDebounce } from '../../hooks/useDebounce';
import { UserStackParamList, UserTabParamList } from '../../navigation/types';
import { getApiErrorMessage } from '../../services/api';
import { vendorsApi } from '../../services/endpoints';
import { useAppDispatch, useAppSelector } from '../../store';
import { setLocation } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { Vendor } from '../../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<UserTabParamList, 'HomeTab'>,
  NativeStackScreenProps<UserStackParamList>
>;

const CATEGORIES = [
  'All',
  'Restaurants',
  'Beauty & Salon',
  'Home Services',
  'Repair Services',
  'Electricians',
  'Plumbers',
  'Photography',
  'Fitness',
  'Other Services',
];

const CITIES = ['All Locations', 'Bhopal', 'Indore', 'Delhi', 'Mumbai', 'Bengaluru'];

export function HomeScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const selectedLocation = useAppSelector((s) => s.auth.selectedLocation);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'rating' | 'recent' | 'featured'>('rating');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [locModalVisible, setLocModalVisible] = useState(false);
  const [customCity, setCustomCity] = useState('');

  const fetchVendors = useCallback(
    async (targetPage: number, isRefresh = false) => {
      if (targetPage === 1 && !isRefresh) setLoading(true);
      setError('');
      try {
        const res = await vendorsApi.list({
          search: debouncedSearch || undefined,
          category: category === 'All' ? undefined : category,
          location:
            selectedLocation && selectedLocation !== 'All Locations'
              ? selectedLocation
              : undefined,
          sort,
          page: targetPage,
          limit: 10,
        });
        setTotalPages(res.pagination.totalPages);
        setPage(targetPage);
        setVendors((prev) =>
          targetPage === 1 ? res.items : [...prev, ...res.items],
        );
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [debouncedSearch, category, selectedLocation, sort],
  );

  useEffect(() => {
    fetchVendors(1);
  }, [fetchVendors]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVendors(1, true);
  };

  const onEndReached = () => {
    if (!loadingMore && !loading && page < totalPages) {
      setLoadingMore(true);
      fetchVendors(page + 1);
    }
  };

  const cycleSort = () => {
    setSort((prev) =>
      prev === 'rating' ? 'featured' : prev === 'featured' ? 'recent' : 'rating',
    );
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <ScreenWrapper edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {firstName}!
            </Text>
            <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>
              Discover trusted local vendors
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setLocModalVisible(true)}
            style={[
              styles.locPill,
              { backgroundColor: colors.primaryLight, borderColor: colors.border },
            ]}
          >
            <MapPin size={14} color={colors.primary} />
            <Text style={[styles.locText, { color: colors.primary }]} numberOfLines={1}>
              {selectedLocation || 'All Locations'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Search size={18} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search vendors, services..."
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.text }]}
            />
            {search ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <X size={16} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          <TouchableOpacity
            onPress={cycleSort}
            style={[
              styles.sortBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <ArrowUpDown size={16} color={colors.primary} />
            <Text style={[styles.sortText, { color: colors.text }]}>
              {sort === 'rating' ? 'Top' : sort === 'featured' ? 'Featured' : 'New'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cats}
        >
          {CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.listPad}>
          <LoadingSkeleton count={4} />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchVendors(1)} />
      ) : (
        <FlatList
          data={vendors}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listPad}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <VendorCard
              vendor={item}
              onPress={() =>
                navigation.navigate('VendorDetails', { vendorId: item._id })
              }
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No vendors found"
              subtitle="Try clearing filters or selecting All Locations."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setCategory('All');
                dispatch(setLocation('All Locations'));
              }}
            />
          }
        />
      )}

      <Modal
        visible={locModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLocModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Location</Text>
            <View style={styles.cityList}>
              {CITIES.map((city) => (
                <TouchableOpacity
                  key={city}
                  onPress={() => {
                    dispatch(setLocation(city));
                    setLocModalVisible(false);
                  }}
                  style={[
                    styles.cityChip,
                    {
                      backgroundColor:
                        selectedLocation === city ? colors.primary : colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selectedLocation === city ? colors.white : colors.text,
                      fontWeight: '600',
                      fontSize: 13,
                    }}
                  >
                    {city}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={customCity}
              onChangeText={setCustomCity}
              placeholder="Or type a city / area..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.cityInput,
                { borderColor: colors.border, color: colors.text },
              ]}
            />
            <PrimaryButton
              title="Apply Location"
              onPress={() => {
                if (customCity.trim()) {
                  dispatch(setLocation(customCity.trim()));
                  setCustomCity('');
                }
                setLocModalVisible(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  greeting: { ...typography.h2 },
  subGreeting: { ...typography.caption, marginTop: 2 },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    maxWidth: 140,
  },
  locText: { ...typography.caption, fontWeight: '700' },
  searchRow: { flexDirection: 'row', gap: 8, marginTop: spacing.md },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, ...typography.body, paddingVertical: 0 },
  sortBtn: {
    height: 44,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sortText: { ...typography.caption, fontWeight: '600' },
  cats: { paddingVertical: spacing.md },
  listPad: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
    gap: 14,
  },
  modalTitle: { ...typography.h3 },
  cityList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cityChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full },
  cityInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    height: 44,
  },
});
