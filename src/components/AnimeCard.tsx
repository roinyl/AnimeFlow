import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Anime } from '../models/anime';
import { animeTitle } from '../models/anime';
import { theme } from '../theme';
import { useThemedStyles } from '../useThemedStyles';

type Props = {
  anime: Anime;
  wide: boolean;
  isFavorite?: boolean;
  onFavorite?: () => void;
};

export function AnimeCard({ anime, wide, isFavorite = false, onFavorite }: Props) {
  const styles = useThemedStyles(baseStyles);
  const image = anime.coverImage.extraLarge || anime.coverImage.large;
  return (
    <View style={[styles.card, wide ? styles.wide : styles.compact]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(`/anime/${anime.id}`)}
        style={({ pressed }) => [wide ? styles.cardContentWide : styles.cardContentCompact, pressed && styles.pressed]}>
        <View style={[styles.posterWrap, wide ? styles.posterWide : styles.posterCompact]}>
          {image ? <Image source={{ uri: image }} style={styles.poster} resizeMode="cover" /> : <View style={styles.posterFallback}><Text style={styles.fallbackText}>✦</Text></View>}
          {wide ? <LinearGradient colors={['transparent', 'rgba(5,7,13,0.94)']} locations={[0.05, 1]} style={styles.posterShade}><Text numberOfLines={2} style={styles.overlayTitle}>{animeTitle(anime)}</Text><Text style={styles.overlayMeta}>{anime.seasonYear || 'ANIME'}  ·  {anime.format || 'SÉRIE'}</Text></LinearGradient> : null}
          {anime.averageScore ? <View style={styles.score}><Text style={styles.scoreText}>★ {(anime.averageScore / 10).toFixed(1)}</Text></View> : null}
        </View>
        <View style={styles.info}>
          {!wide ? <><Text numberOfLines={2} style={styles.name}>{animeTitle(anime)}</Text><Text numberOfLines={1} style={styles.meta}>{anime.seasonYear || 'Anime'}  ·  {anime.format || 'Série'}</Text></> : null}
          <View style={styles.tags}>
            {(anime.genres || []).slice(0, wide ? 2 : 3).map((genre) => <Text key={genre} style={styles.tag}>{genre}</Text>)}
          </View>
        </View>
      </Pressable>
      {onFavorite ? (
        <Pressable accessibilityRole="button" accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} onPress={onFavorite} style={[styles.heart, !wide && styles.heartCompact]}>
          <Text style={[styles.heartText, isFavorite && styles.heartActive]}>{isFavorite ? '♥' : '♡'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  card: { overflow: 'hidden', backgroundColor: 'transparent', borderRadius: 19 },
  wide: { flex: 1, minWidth: 180, maxWidth: 300, marginBottom: 16 },
  compact: { width: '100%', marginBottom: 12, padding: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5EF', shadowColor: '#34274E', shadowOpacity: 0.045, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 1 },
  cardContentWide: { width: '100%' },
  cardContentCompact: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  posterWrap: { position: 'relative', overflow: 'hidden', backgroundColor: theme.surfaceRaised, borderRadius: 17, borderWidth: 1, borderColor: '#ffffff12' },
  posterWide: { width: '100%', aspectRatio: 0.73 },
  posterCompact: { width: 82, height: 112, borderRadius: 12 },
  poster: { width: '100%', height: '100%' },
  posterShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 128, paddingHorizontal: 13, paddingBottom: 14, justifyContent: 'flex-end' },
  overlayTitle: { color: '#fff', fontSize: 15, lineHeight: 19, fontWeight: '900' },
  overlayMeta: { color: '#D6D1DF', fontSize: 8, fontWeight: '800', letterSpacing: 0.8, marginTop: 5 },
  posterFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fallbackText: { color: theme.purple, fontSize: 32 },
  score: { position: 'absolute', top: 9, left: 9, backgroundColor: 'rgba(8,10,18,0.84)', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#ffffff20' },
  scoreText: { color: theme.yellow, fontSize: 11, fontWeight: '800' },
  heart: { position: 'absolute', top: 8, right: 8, width: 35, height: 35, borderRadius: 18, backgroundColor: 'rgba(8,10,18,0.82)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#ffffff24' },
  heartCompact: { top: 18, left: 49, right: 'auto' },
  heartText: { color: '#fff', fontSize: 21, lineHeight: 25 },
  heartActive: { color: theme.pink },
  info: { paddingTop: 7, paddingHorizontal: 2, flex: 1 },
  name: { color: theme.text, fontSize: 14, lineHeight: 19, fontWeight: '800' },
  meta: { color: theme.muted, fontSize: 11, marginTop: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 9 },
  tag: { color: '#6846A8', backgroundColor: '#F1ECFA', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, fontSize: 9, overflow: 'hidden' },
});
