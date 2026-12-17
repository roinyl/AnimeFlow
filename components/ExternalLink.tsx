import React from 'react';
import { Linking, Pressable, StyleSheet, Text } from 'react-native';

export function ExternalLink({ href, label }: { href: string; label: string }) {
  async function openLink() {
    try {
      await Linking.openURL(href);
    } catch (error) {
      console.warn('Impossible d’ouvrir le lien externe.', error);
    }
  }

  return (
    <Pressable accessibilityRole="link" onPress={() => void openLink()} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', paddingVertical: 5 },
  label: { color: '#BFA2FF', fontSize: 11, fontWeight: '800' },
  pressed: { opacity: 0.65 },
});
