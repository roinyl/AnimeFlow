import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink } from '@/components/ExternalLink';
import { ActionButton } from '@/src/components/ActionButton';
import { ScreenFrame } from '@/src/components/ScreenFrame';
import { useApp } from '@/src/context/AppContext';
import type { Anime } from '@/src/models/anime';
import { animeTitle } from '@/src/models/anime';
import { clampRating } from '@/src/models/library';
import { fetchAnimeById } from '@/src/services/anilist';
import { theme } from '@/src/theme';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function AnimeDetailScreen() {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const animeId = Number(id);
  const { width } = useWindowDimensions();
  const desktop = width >= 820;
  const { user, favorites, watchlist, reviews, addFavorite, removeFavorite, addWatchItem, setWatchStatus, addReview, removeReview } = useApp();
  const [anime, setAnime] = useState<Anime | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState('');
  const [rating, setRating] = useState('8');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const favorite = favorites.find((item) => item.animeId === animeId);
  const inWatchlist = watchlist.find((item) => item.animeId === animeId);
  const review = reviews.find((item) => item.animeId === animeId);

  useEffect(() => {
    let active = true;
    if (!Number.isFinite(animeId)) return () => { active = false; };
    fetchAnimeById(animeId).then((result) => {
      if (!active) return;
      setAnime(result);
      setLoadError('');
      setLoadedId(animeId);
    }).catch((cause: unknown) => {
      if (!active) return;
      setLoadError(cause instanceof Error ? cause.message : 'Impossible de charger cette fiche.');
      setLoadedId(animeId);
    });
    return () => { active = false; };
  }, [animeId]);

  useEffect(() => {
    if (review) {
      // Sync a live Firestore update into the editable form fields.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRating(String(review.rating));
      setBody(review.body);
    }
  }, [review]);

  async function runAction(action: () => Promise<void>, success: string) {
    if (!user) { router.push('/profile'); return; }
    setBusy(true); setFeedback('');
    try { await action(); setFeedback(success); }
    catch (cause) { setFeedback(cause instanceof Error ? cause.message : 'Une erreur est survenue.'); }
    finally { setBusy(false); }
  }

  const description = (anime?.description || 'Aucune description disponible.').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const loading = Number.isFinite(animeId) && loadedId !== animeId;
  const error = !Number.isFinite(animeId) ? 'Identifiant invalide.' : loadedId === animeId ? loadError : '';

  if (loading) return <ScreenFrame scroll={false} contentStyle={styles.center}><ActivityIndicator color={theme.mint} size="large" /><Text style={styles.muted}>Chargement de la fiche…</Text></ScreenFrame>;
  if (error || !anime) return <ScreenFrame title="Fiche indisponible" subtitle={error}><ActionButton label="Retour au catalogue" onPress={() => router.replace('/')} /></ScreenFrame>;

  return (
    <ScreenFrame scroll={false} contentStyle={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} style={styles.back}><Text style={styles.backText}>‹  Retour au catalogue</Text></Pressable>
        <View style={[styles.hero, desktop && styles.heroDesktop]}>
          {anime.bannerImage ? <Image source={{ uri: anime.bannerImage }} style={styles.banner} resizeMode="cover" /> : null}
          <View style={styles.heroShade} />
          <View style={[styles.heroContent, desktop && styles.heroContentDesktop]}>
            {anime.coverImage.extraLarge || anime.coverImage.large ? <Image source={{ uri: anime.coverImage.extraLarge || anime.coverImage.large || '' }} style={[styles.poster, desktop && styles.posterDesktop]} /> : null}
            <View style={styles.heroInfo}>
              <Text style={styles.kicker}>{anime.format || 'ANIME'}{anime.seasonYear ? `  ·  ${anime.seasonYear}` : ''}</Text>
              <Text style={styles.title}>{animeTitle(anime)}</Text>
              {anime.title.native ? <Text style={styles.nativeTitle}>{anime.title.native}</Text> : null}
              <View style={styles.metaRow}>
                {anime.averageScore ? <Pill label={`★ ${(anime.averageScore / 10).toFixed(1)}`} color={theme.yellow} /> : null}
                {anime.episodes ? <Pill label={`${anime.episodes} épisodes`} /> : null}
                {anime.status ? <Pill label={anime.status.replaceAll('_', ' ')} /> : null}
              </View>
              <View style={styles.genres}>{anime.genres.map((genre) => <Pill key={genre} label={genre} />)}</View>
            </View>
          </View>
        </View>

        <View style={[styles.columns, desktop && styles.columnsDesktop]}>
          <View style={styles.mainColumn}>
            <Text style={styles.sectionTitle}>À propos</Text>
            <Text style={styles.description}>{description}</Text>
            <View style={styles.actions}>
              <ActionButton label={favorite ? '♥  Dans tes favoris' : '♡  Ajouter aux favoris'} secondary={!!favorite} busy={busy} onPress={() => void runAction(() => favorite ? removeFavorite(favorite.id) : addFavorite(anime), favorite ? 'Favori retiré.' : 'Ajouté aux favoris.')} style={styles.flexButton} />
              <ActionButton label={inWatchlist ? '✓  Dans ta watchlist' : '+  Ajouter à ma liste'} busy={busy} onPress={() => void runAction(() => inWatchlist ? setWatchStatus(inWatchlist.id, 'CURRENT') : addWatchItem(anime), inWatchlist ? 'Statut mis à jour.' : 'Ajouté à ta watchlist.')} style={styles.flexButton} />
            </View>
            {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
              <View style={styles.sourceRow}><Text style={styles.source}>Données fournies par AniList</Text>{anime.siteUrl ? <ExternalLink href={anime.siteUrl} label="Voir la fiche originale ↗" /> : null}</View>
          </View>
          <View style={styles.reviewCard}>
            <Text style={styles.sectionTitle}>{review ? 'Modifier ton avis' : 'Ton avis'}</Text>
            <Text style={styles.formLabel}>Ta note sur 10</Text>
            <TextInput value={rating} onChangeText={setRating} keyboardType="number-pad" style={styles.rating} placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} />
            <Text style={styles.formLabel}>Quelques mots</Text>
            <TextInput value={body} onChangeText={setBody} multiline style={styles.reviewInput} placeholder="Qu’est-ce que tu en as pensé ?" placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} />
            <ActionButton label={review ? 'Mettre à jour mon avis' : 'Publier mon avis'} busy={busy} onPress={() => void runAction(() => addReview(anime, clampRating(Number(rating) || 1), body, review?.id), review ? 'Avis mis à jour.' : 'Avis enregistré.')} />
            {review ? <Pressable onPress={() => { setRating('8'); setBody(''); void runAction(() => removeReview(review.id), 'Avis supprimé.'); }} style={styles.deleteReview}><Text style={styles.deleteText}>Supprimer mon avis</Text></Pressable> : null}
          </View>
        </View>
      </ScrollView>
    </ScreenFrame>
  );
}

function Pill({ label, color = '#D6C7F8' }: { label: string; color?: string }) {
  const styles = useThemedStyles(baseStyles);
  return <View style={styles.pill}><Text style={[styles.pillText, { color }]}>{label}</Text></View>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 10, paddingBottom: 0 },
  scrollContent: { paddingBottom: 42 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  muted: { color: theme.muted },
  back: { alignSelf: 'flex-start', paddingVertical: 10, paddingHorizontal: 2, marginBottom: 12 },
  backText: { color: theme.purple, fontSize: 13, fontWeight: '800' },
  hero: { minHeight: 295, borderRadius: 22, overflow: 'hidden', backgroundColor: '#171323', justifyContent: 'flex-end' },
  heroDesktop: { minHeight: 350 },
  banner: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%', opacity: 0.4 },
  heroShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(8,10,18,0.66)' },
  heroContent: { flexDirection: 'row', alignItems: 'flex-end', gap: 18, padding: 18 },
  heroContentDesktop: { gap: 26, padding: 26 },
  poster: { width: 110, height: 155, borderRadius: 14, borderWidth: 1, borderColor: '#ffffff35', backgroundColor: theme.surfaceRaised },
  posterDesktop: { width: 155, height: 215 },
  heroInfo: { flex: 1, justifyContent: 'flex-end' },
  kicker: { color: theme.mint, fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 7 },
  title: { color: '#FFFFFF', fontSize: 27, lineHeight: 31, fontWeight: '900' },
  nativeTitle: { color: '#D5D0E0', fontSize: 12, marginTop: 5 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pill: { backgroundColor: 'rgba(12,14,24,0.78)', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#ffffff20' },
  pillText: { fontSize: 10, fontWeight: '700' },
  columns: { gap: 18, marginTop: 20 },
  columnsDesktop: { flexDirection: 'row', alignItems: 'flex-start' },
  mainColumn: { flex: 1, minWidth: 0, backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, padding: 18 },
  reviewCard: { flex: 1, minWidth: 280, backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, padding: 18 },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: '900', marginBottom: 12 },
  description: { color: '#5D5967', fontSize: 13, lineHeight: 22 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 19 },
  flexButton: { flex: 1, minWidth: 160 },
  feedback: { color: theme.mint, fontSize: 12, marginTop: 11 },
  sourceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 12 },
  source: { color: '#737A90', fontSize: 10 },
  formLabel: { color: '#4C4755', fontSize: 11, fontWeight: '800', marginBottom: 7, marginTop: 6 },
  rating: { width: 88, color: theme.text, backgroundColor: '#F8F7FA', borderWidth: 1, borderColor: '#E7E3ED', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 },
  reviewInput: { minHeight: 110, color: theme.text, textAlignVertical: 'top', backgroundColor: '#F8F7FA', borderWidth: 1, borderColor: '#E7E3ED', borderRadius: 12, padding: 12, marginBottom: 13, outlineStyle: 'none' } as any,
  deleteReview: { alignSelf: 'center', padding: 11, marginTop: 3 },
  deleteText: { color: theme.pink, fontSize: 11, fontWeight: '800' },
});
