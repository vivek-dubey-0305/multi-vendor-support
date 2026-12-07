import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Camera, LogOut, Mail, Shield, User as UserIcon } from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from '../../components/Buttons';
import { CustomInput } from '../../components/CustomInput';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { getApiErrorMessage, uploadImageToCloudinary } from '../../services/api';
import { authApi } from '../../services/endpoints';
import { useAppDispatch, useAppSelector } from '../../store';
import { performLogout, setAuthUser } from '../../store/authSlice';
import { radius, spacing, typography, useAppTheme } from '../../theme';

export function UserProfileScreen() {
  const { colors } = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handlePickAvatar = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    const asset = res.assets?.[0];
    if (!asset?.uri) return;

    setUploading(true);
    setMessage('');
    try {
      const uploaded = await uploadImageToCloudinary(
        { uri: asset.uri, type: asset.type, fileName: asset.fileName },
        'profiles',
      );
      const updated = await authApi.updateMe({ profileImage: uploaded });
      dispatch(setAuthUser(updated));
      setMessage('Profile photo updated');
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSaveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setMessage('');
    try {
      const updated = await authApi.updateMe({ name: name.trim() });
      dispatch(setAuthUser(updated));
      setMessage('Profile updated');
    } catch (err) {
      setMessage(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper keyboardAware edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>

        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            {user?.profileImage?.secure_url ? (
              <Image source={{ uri: user.profileImage.secure_url }} style={styles.avatarImg} />
            ) : (
              <UserIcon size={38} color={colors.primary} />
            )}
            <TouchableOpacity
              onPress={handlePickAvatar}
              disabled={uploading}
              style={[styles.camBtn, { backgroundColor: colors.primary }]}
            >
              <Camera size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>
            {user?.name || 'Customer'}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
            {user?.email}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <CustomInput
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="Your full name"
            leftIcon={<UserIcon size={18} color={colors.textMuted} />}
          />

          <View style={styles.infoRow}>
            <Mail size={16} color={colors.textMuted} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {user?.email}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Shield size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.primary, fontWeight: '700' }]}>
              Role: {user?.role}
            </Text>
          </View>

          {message ? (
            <Text style={[styles.msg, { color: colors.primary }]}>{message}</Text>
          ) : null}

          <PrimaryButton
            title={uploading ? 'Uploading Photo...' : 'Save Changes'}
            loading={saving || uploading}
            onPress={handleSaveName}
            style={{ marginTop: spacing.md }}
          />
        </View>

        <SecondaryButton
          title="Logout"
          leftIcon={<LogOut size={18} color={colors.error} />}
          onPress={() => dispatch(performLogout())}
          style={{ marginTop: spacing.xl }}
        />
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxxl },
  headerTitle: { ...typography.h2, marginBottom: spacing.lg },
  avatarSection: { alignItems: 'center', marginBottom: spacing.xl },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: '100%', height: '100%', borderRadius: 46 },
  camBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { ...typography.h2, marginTop: 10 },
  userEmail: { ...typography.caption, marginTop: 2 },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  infoText: { ...typography.body },
  msg: { ...typography.caption, fontWeight: '600', marginTop: 4 },
});
