import React from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRight, Store, User as UserIcon } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../../components/Buttons';
import { AuthStackParamList } from '../../navigation/types';
import { setSelectedRole } from '../../store/authSlice';
import { useAppDispatch, useAppSelector } from '../../store';
import { CONTENT_MAX_WIDTH, radius, spacing, typography, useAppTheme } from '../../theme';
import { UserRole } from '../../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelection'>;

export function RoleSelectionScreen({ navigation }: Props) {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const selectedRole = useAppSelector((s) => s.auth.selectedRole);

  const selectRole = (role: UserRole) => {
    dispatch(setSelectedRole(role));
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={[styles.root, { backgroundColor: colors.primaryDark }]}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, { maxWidth: CONTENT_MAX_WIDTH }]}>
          <View style={styles.hero}>
            <Image
              source={require('../../assets/app_icon.png')}
              style={styles.logoImg}
              resizeMode="cover"
            />
            <Text style={styles.brand}>VendorHub</Text>
            <Text style={styles.tagline}>Discover • Book • Enjoy</Text>
          </View>

          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>Login as</Text>

            <View style={styles.roleRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => selectRole('USER')}
                style={[
                  styles.roleCard,
                  {
                    backgroundColor:
                      selectedRole === 'USER' ? colors.primary : colors.surfaceMuted,
                    borderColor:
                      selectedRole === 'USER' ? colors.primary : colors.border,
                  },
                ]}
              >
                <UserIcon
                  size={28}
                  color={selectedRole === 'USER' ? colors.white : colors.primary}
                />
                <Text
                  style={[
                    styles.roleTitle,
                    { color: selectedRole === 'USER' ? colors.white : colors.text },
                  ]}
                >
                  User
                </Text>
                <Text
                  style={[
                    styles.roleSub,
                    {
                      color:
                        selectedRole === 'USER'
                          ? 'rgba(255,255,255,0.85)'
                          : colors.textSecondary,
                    },
                  ]}
                >
                  Find & Book Vendors
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => selectRole('VENDOR')}
                style={[
                  styles.roleCard,
                  {
                    backgroundColor:
                      selectedRole === 'VENDOR' ? colors.primary : colors.surfaceMuted,
                    borderColor:
                      selectedRole === 'VENDOR' ? colors.primary : colors.border,
                  },
                ]}
              >
                <Store
                  size={28}
                  color={selectedRole === 'VENDOR' ? colors.white : colors.primary}
                />
                <Text
                  style={[
                    styles.roleTitle,
                    { color: selectedRole === 'VENDOR' ? colors.white : colors.text },
                  ]}
                >
                  Vendor
                </Text>
                <Text
                  style={[
                    styles.roleSub,
                    {
                      color:
                        selectedRole === 'VENDOR'
                          ? 'rgba(255,255,255,0.85)'
                          : colors.textSecondary,
                    },
                  ]}
                >
                  Manage Your Business
                </Text>
              </TouchableOpacity>
            </View>

            <PrimaryButton
              title="Continue"
              onPress={() => navigation.navigate('EmailAuth', { mode: 'login' })}
              leftIcon={<ArrowRight size={18} color={colors.white} />}
              style={styles.cta}
            />

            <TouchableOpacity
              onPress={() => navigation.navigate('EmailAuth', { mode: 'signup' })}
              style={styles.signupWrap}
            >
              <Text style={[styles.signupText, { color: colors.textSecondary }]}>
                New here?{' '}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'space-between' },
  container: { flex: 1, width: '100%', alignSelf: 'center', justifyContent: 'space-between' },
  hero: {
    flex: 1,
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  logoImg: {
    width: 92,
    height: 92,
    borderRadius: 24,
    marginBottom: spacing.md,
  },
  brand: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
  tagline: { fontSize: 14, color: '#CBD5E1', marginTop: 6, fontWeight: '500' },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
  },
  sheetTitle: { ...typography.h3, textAlign: 'center', marginBottom: spacing.lg },
  roleRow: { flexDirection: 'row', gap: 12, marginBottom: spacing.xl },
  roleCard: {
    flex: 1,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 6,
  },
  roleTitle: { ...typography.h3, marginTop: 4 },
  roleSub: { ...typography.caption, textAlign: 'center' },
  cta: { marginTop: 4 },
  signupWrap: { marginTop: spacing.lg, alignItems: 'center', paddingVertical: 6 },
  signupText: { ...typography.body },
});
