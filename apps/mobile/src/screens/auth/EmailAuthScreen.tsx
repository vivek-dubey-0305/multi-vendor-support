import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Briefcase, Mail, Store, User as UserIcon } from 'lucide-react-native';
import { PrimaryButton } from '../../components/Buttons';
import { CustomInput } from '../../components/CustomInput';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { AuthStackParamList } from '../../navigation/types';
import { getApiErrorMessage } from '../../services/api';
import { authApi } from '../../services/endpoints';
import { useAppSelector } from '../../store';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { emailAuthSchema } from '../../validation/schemas';

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailAuth'>;

interface FormValues {
  email: string;
  name?: string;
  businessName?: string;
  category?: string;
}

export function EmailAuthScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const role = useAppSelector((s) => s.auth.selectedRole);
  const [mode, setMode] = useState<'login' | 'signup'>(route.params?.mode || 'login');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(emailAuthSchema),
    defaultValues: { email: '', name: '', businessName: '', category: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setApiError('');
    setLoading(true);
    try {
      await authApi.requestOtp(values.email.trim(), role);
      navigation.navigate('VerifyOtp', {
        email: values.email.trim().toLowerCase(),
        role,
        name: values.name?.trim() || undefined,
        businessName: values.businessName?.trim() || undefined,
        category: values.category?.trim() || undefined,
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper keyboardAware edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primaryLight }]}>
            {role === 'VENDOR' ? (
              <Store size={32} color={colors.primary} />
            ) : (
              <UserIcon size={32} color={colors.primary} />
            )}
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            {role === 'VENDOR' ? 'Vendor' : 'User'}{' '}
            {mode === 'signup' ? 'Sign Up' : 'Login'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {mode === 'signup'
              ? 'Enter your email to verify and create your account'
              : 'Enter your email to receive a 6-digit OTP'}
          </Text>
        </View>

        {apiError ? (
          <View style={[styles.errorBanner, { backgroundColor: colors.errorLight }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{apiError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <CustomInput
              label="Email Address"
              placeholder="Enter email address"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
              leftIcon={<Mail size={18} color={colors.textMuted} />}
            />
          )}
        />

        {mode === 'signup' ? (
          <>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <CustomInput
                  label="Your Name"
                  placeholder="Enter your full name"
                  value={value}
                  onChangeText={onChange}
                  leftIcon={<UserIcon size={18} color={colors.textMuted} />}
                />
              )}
            />

            {role === 'VENDOR' ? (
              <>
                <Controller
                  control={control}
                  name="businessName"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="Business / Organization Name"
                      placeholder="e.g. Pizza Palace"
                      value={value}
                      onChangeText={onChange}
                      leftIcon={<Store size={18} color={colors.textMuted} />}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="category"
                  render={({ field: { onChange, value } }) => (
                    <CustomInput
                      label="Business Category"
                      placeholder="e.g. Restaurants, Beauty & Salon, Repair"
                      value={value}
                      onChangeText={onChange}
                      leftIcon={<Briefcase size={18} color={colors.textMuted} />}
                    />
                  )}
                />
              </>
            ) : null}
          </>
        ) : null}

        <PrimaryButton
          title="Continue"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          style={styles.submitBtn}
        />

        <TouchableOpacity
          onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}
          style={styles.toggleWrap}
        >
          <Text style={[styles.toggleText, { color: colors.textSecondary }]}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>
              {mode === 'login' ? 'Sign Up' : 'Login'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  backBtn: { paddingVertical: spacing.md, alignSelf: 'flex-start' },
  header: { alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.xxl },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.h1 },
  subtitle: { ...typography.body, textAlign: 'center', marginTop: 6 },
  errorBanner: { padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md },
  errorText: { ...typography.caption, fontWeight: '600' },
  submitBtn: { marginTop: spacing.sm },
  toggleWrap: { marginTop: spacing.xl, alignItems: 'center' },
  toggleText: { ...typography.body },
});
