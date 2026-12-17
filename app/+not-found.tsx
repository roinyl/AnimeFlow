import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '@/src/theme';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function NotFoundScreen() {
  const styles = useThemedStyles(baseStyles);
  return (
    <>
      <Stack.Screen options={{ title: 'Page introuvable', headerShown: false }} />
      <View style={styles.container}>
        <Text style={styles.symbol}>404</Text>
        <Text style={styles.title}>Cette page n’existe pas.</Text>
        <Text style={styles.description}>On dirait que cette route s’est perdue dans un autre univers.</Text>
        <Link href="/(tabs)" style={styles.link}>
          <Text style={styles.linkText}>Retour à la découverte</Text>
        </Link>
      </View>
    </>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: theme.background,
  },
  symbol: { color: theme.purple, fontSize: 64, fontWeight: '900' },
  title: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '900',
    marginTop: 10,
  },
  description: { color: theme.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  link: {
    marginTop: 22,
    paddingVertical: 13,
    paddingHorizontal: 18,
    backgroundColor: theme.purple,
    borderRadius: 12,
  },
  linkText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
