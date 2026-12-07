import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { CONTENT_MAX_WIDTH, useAppTheme } from '../theme';

interface ScreenWrapperProps {
  children: React.ReactNode;
  edges?: Edge[];
  style?: ViewStyle;
  keyboardAware?: boolean;
  statusBarStyle?: 'light-content' | 'dark-content';
}

export function ScreenWrapper({
  children,
  edges = ['top', 'left', 'right'],
  style,
  keyboardAware = false,
  statusBarStyle,
}: ScreenWrapperProps) {
  const { colors, isDark } = useAppTheme();
  const barStyle = statusBarStyle || (isDark ? 'light-content' : 'dark-content');

  const content = (
    <View style={[styles.inner, { maxWidth: CONTENT_MAX_WIDTH }, style]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={barStyle} />
      {keyboardAware ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  inner: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
});
