import { Tabs } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions } from 'react-native';
import { theme } from '@/src/theme';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function TabLayout() {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: mode === 'dark' ? '#BDA8FF' : theme.purple,
        tabBarInactiveTintColor: mode === 'dark' ? '#A6A5B6' : theme.muted,
        tabBarStyle: [styles.bar, desktop && styles.hiddenBar],
        tabBarLabelStyle: styles.label,
        sceneStyle: { backgroundColor: mode === 'dark' ? '#0E101B' : theme.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Découvrir',
          tabBarLabel: 'Découvrir',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 19 }}>⌕</Text>,
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: 'Ma watchlist',
          tabBarLabel: 'Watchlist',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 17 }}>▤</Text>,
        }}
      />
      <Tabs.Screen
        name="collection"
        options={{
          title: 'Collection',
          tabBarLabel: 'Collection',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>♡</Text>,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Mon compte',
          tabBarLabel: 'Mon compte',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 17 }}>◉</Text>,
        }}
      />
    </Tabs>
  );
}

const baseStyles = StyleSheet.create({
  bar: { height: 68, paddingTop: 7, paddingBottom: 8, backgroundColor: '#FFFFFF', borderTopColor: '#E8E5EF', borderTopWidth: 1 },
  hiddenBar: { display: 'none' },
  label: { fontSize: 10, fontWeight: '700' },
});
