import React from 'react';
import { Link, usePathname } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/src/context/ThemeContext';
import { theme } from '@/src/theme';
import { useThemedStyles } from '@/src/useThemedStyles';

type Props = React.PropsWithChildren<{
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  contentStyle?: ScrollViewProps['contentContainerStyle'];
}>;

export function ScreenFrame({ children, eyebrow, title, subtitle, scroll = true, contentStyle }: Props) {
  const styles = useThemedStyles(baseStyles);
  const { mode, toggleMode } = useAppTheme();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const desktop = width >= 900;
  const content = (
    <View style={[styles.content, contentStyle]}>
      {(eyebrow || title || subtitle) && (
        <View style={styles.heading}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.topbar}>
        <Link href="/" asChild><Pressable style={styles.brand} accessibilityRole="link"><LinearGradient colors={['#B777FF', '#FF6C9A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.brandMark}><Text style={styles.brandMarkText}>✦</Text></LinearGradient><View><Text style={styles.brandName}>animeflow</Text><Text style={styles.brandCaption}>TON UNIVERS ANIME</Text></View></Pressable></Link>
        {desktop ? <View style={styles.nav}>
          <NavLink href="/" label="Découvrir" active={pathname === '/'} />
          <NavLink href="/watchlist" label="Ma watchlist" active={pathname === '/watchlist'} />
          <NavLink href="/collection" label="Ma collection" active={pathname === '/collection'} />
          <NavLink href="/profile" label="Mon compte" active={pathname === '/profile'} />
        </View> : null}
        <Pressable accessibilityRole="switch" accessibilityLabel="Mode sombre" accessibilityState={{ checked: mode === 'dark' }} aria-checked={mode === 'dark'} onPress={toggleMode} style={({ pressed }) => [styles.themeToggle, pressed && styles.pressed]}>
          <Text style={styles.themeIcon}>{mode === 'dark' ? '☾' : '☀'}</Text>
          {desktop ? <Text style={styles.themeLabel}>{mode === 'dark' ? 'Sombre' : 'Clair'}</Text> : null}
          <View style={[styles.switchTrack, mode === 'dark' && styles.switchTrackOn]}><View style={[styles.switchThumb, mode === 'dark' && styles.switchThumbOn]} /></View>
        </Pressable>
      </View>
      {scroll ? <ScrollView contentContainerStyle={styles.scroll}>{content}</ScrollView> : content}
    </SafeAreaView>
  );
}

function NavLink({ href, label, active }: { href: '/' | '/watchlist' | '/collection' | '/profile'; label: string; active: boolean }) {
  const styles = useThemedStyles(baseStyles);
  return <Link href={href} asChild><Pressable accessibilityRole="link" style={StyleSheet.flatten([styles.navLink, active && styles.navLinkActive])}><Text style={[styles.navText, active && styles.navTextActive]}>{label}</Text></Pressable></Link>;
}

const baseStyles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  scroll: { flexGrow: 1 },
  topbar: { height: 72, width: '100%', paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#EBE9F0', zIndex: 5 },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  brandName: { color: theme.text, fontSize: 16, fontWeight: '900', letterSpacing: -0.6 },
  brandCaption: { color: '#9692A0', fontSize: 7, fontWeight: '800', letterSpacing: 1.25, marginTop: 2 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navLink: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: 11, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5EF' },
  navLinkActive: { backgroundColor: '#F1ECFC', borderColor: '#DDD1F5' },
  navText: { color: '#777382', fontSize: 12, fontWeight: '700' },
  navTextActive: { color: theme.purple },
  themeToggle: { marginLeft: 18, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 11, borderWidth: 1, borderColor: '#E8E5EF', borderRadius: 11, backgroundColor: '#FFFFFF' },
  themeIcon: { color: theme.purple, fontSize: 17, fontWeight: '700' },
  themeLabel: { color: theme.text, fontSize: 11, fontWeight: '800' },
  switchTrack: { width: 30, height: 17, borderRadius: 9, backgroundColor: '#EAE7F0', padding: 2, justifyContent: 'center' },
  switchTrackOn: { backgroundColor: '#7547E8' },
  switchThumb: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#fff', alignSelf: 'flex-start' },
  switchThumbOn: { alignSelf: 'flex-end' },
  pressed: { opacity: 0.7 },
  content: { width: '100%', maxWidth: 1180, alignSelf: 'center', paddingHorizontal: 30, paddingTop: 30, paddingBottom: 52 },
  heading: { marginBottom: 24 },
  eyebrow: { color: theme.mint, fontSize: 9, fontWeight: '900', letterSpacing: 1.8, marginBottom: 8 },
  title: { color: theme.text, fontSize: 31, fontWeight: '900', letterSpacing: -1 },
  subtitle: { color: theme.muted, fontSize: 13, marginTop: 7, lineHeight: 20, maxWidth: 660 },
});
