import React, { ComponentRef, useRef } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputKeyPressEvent,
  View,
} from 'react-native';
import { radius, useAppTheme } from '../theme';

interface OTPInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}

type InputRef = ComponentRef<typeof TextInput>;

export function OTPInput({ value, onChange, length = 6 }: OTPInputProps) {
  const { colors } = useAppTheme();
  const refs = useRef<Array<InputRef | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] || '');

  const handleChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, length);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, length - 1);
      refs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    onChange(next.join(''));

    if (cleaned && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: TextInputKeyPressEvent, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      onChange(next.join(''));
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.row}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          value={digit}
          onChangeText={(t) => handleChange(t, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={length}
          textContentType="oneTimeCode"
          style={[
            styles.box,
            {
              backgroundColor: colors.surface,
              borderColor: digit ? colors.primary : colors.border,
              color: colors.text,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  box: {
    flex: 1,
    maxWidth: 50,
    height: 54,
    borderWidth: 1.5,
    borderRadius: radius.md,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
  },
});
