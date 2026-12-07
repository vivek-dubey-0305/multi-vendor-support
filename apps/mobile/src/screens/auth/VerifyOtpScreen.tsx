import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { PrimaryButton } from '../../components/Buttons';
import { OTPInput } from '../../components/OTPInput';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { AuthStackParamList } from '../../navigation/types';
import { getApiErrorMessage } from '../../services/api';
import { authApi } from '../../services/endpoints';
import { radius, spacing, typography, useAppTheme } from '../../theme';
import { saveTokens } from '../../utils/storage';

type Props = NativeStackScreenProps<AuthStackParamList, 'VerifyOtp'>;

export function VerifyOtpScreen({ navigation, route }: Props) {
  const { colors } = useAppTheme();
  const { email, role, name, businessName, category } = route.params;
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await authApi.verifyOtp({
        email,
        otp,
        role,
        name,
        businessName,
        category,
      });
      await saveTokens({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
      navigation.replace('AuthSuccess', { user: result.user });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      await authApi.requestOtp(email, role);
      setCountdown(60);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setResending(false);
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
          <View style={[styles.iconWrap, { backgroundColor: colors.primaryLight }]}>
            <ShieldCheck size={32} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Verify OTP</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            We sent a 6-digit verification code to{'\n'}
            <Text style={{ color: colors.text, fontWeight: '600' }}>{email}</Text>
          </Text>
        </View>

        {error ? (
          <View style={[styles.errBox, { backgroundColor: colors.errorLight }]}>
            <Text style={[styles.errText, { color: colors.error }]}>{error}</Text>
          </View>
        ) : null}

        <OTPInput value={otp} onChange={setOtp} />

        <PrimaryButton
          title="Verify & Continue"
          onPress={handleVerify}
          loading={loading}
          disabled={otp.length !== 6}
          style={styles.verifyBtn}
        />

        <View style={styles.resendWrap}>
          {countdown > 0 ? (
            <Text style={[styles.timerText, { color: colors.textMuted }]}>
              Resend code in {countdown}s
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResend} disabled={resending}>
              <Text style={[styles.resendLink, { color: colors.primary }]}>
                {resending ? 'Sending...' : 'Resend OTP'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  backBtn: { paddingVertical: spacing.md, alignSelf: 'flex-start' },
  header: { alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.xxl },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.h1 },
  sub: { ...typography.body, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  errBox: { padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.lg },
  errText: { ...typography.caption, fontWeight: '600' },
  verifyBtn: { marginTop: spacing.xxl },
  resendWrap: { marginTop: spacing.xl, alignItems: 'center' },
  timerText: { ...typography.body },
  resendLink: { ...typography.bodyMedium, fontWeight: '700' },
});
