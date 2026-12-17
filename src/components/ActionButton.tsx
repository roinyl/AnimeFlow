import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { theme } from '@/src/theme';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useThemedStyles } from '@/src/useThemedStyles';

type Props = {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
};

export function ActionButton({ label, onPress, secondary = false, disabled = false, busy = false, style }: Props) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" disabled={disabled || busy} onPress={onPress} style={({ pressed }) => [styles.button, secondary ? styles.secondary : styles.primary, (disabled || busy) && styles.disabled, pressed && styles.pressed, style]}>
      {busy ? <ActivityIndicator color={secondary ? (mode === 'dark' ? '#D1BEFF' : theme.purple) : '#FFFFFF'} /> : <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>}
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 13, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' } as any,
  primary: { backgroundColor: theme.purple },
  secondary: { backgroundColor: '#F1ECFC', borderWidth: 1, borderColor: '#DDD1F5' },
  label: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  secondaryLabel: { color: '#6843C0' },
  disabled: { opacity: 0.48 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
