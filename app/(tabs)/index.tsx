import { AnimeCard } from '@/src/components/AnimeCard';
import { ScreenFrame } from '@/src/components/ScreenFrame';
import { useApp } from '@/src/context/AppContext';
import { useAppTheme } from '@/src/context/ThemeContext';
import { ANIME_GENRES, useAnimeCatalog } from '@/src/hooks/useAnimeCatalog';
import { theme } from '@/src/theme';
import { useThemedStyles } from '@/src/useThemedStyles';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

export default function DiscoverScreen() {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  const accent = mode === 'dark' ? '#BDA8FF' : theme.purple;
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const compact = height < 900;
  const showHero = height >= 650;
  const columns = width >= 1250 ? 4 : wide ? 3 : 1;
  const catalog = useAnimeCatalog();
  const { user, favorites, addFavorite, removeFavorite } = useApp();
  const [favoriteError, setFavoriteError] = React.useState('');

  async function toggleFavorite(anime: (typeof catalog.items)[number]) {
    if (!user) return;
    setFavoriteError('');
    try {
      const saved = favorites.some((item) => item.animeId === anime.id);
      if (saved) await removeFavorite(String(anime.id));
      else await addFavorite(anime);
    } catch (error) {
      setFavoriteError(error instanceof Error ? error.message : 'Impossible de modifier ce favori.');
    }
  }

  return (
    <ScreenFrame scroll={!wide} contentStyle={[styles.screen, !wide && styles.mobileScreen]}>
      {showHero ? <LinearGradient colors={['#44266E', '#26203F', '#171B2D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, wide && styles.heroWide, compact && styles.heroCompact]}>
        <View style={styles.heroGlow} />
        <View style={styles.heroText}>
          <View style={styles.heroPill}><View style={styles.heroDot} /><Text style={styles.heroKicker}>TA PROCHAINE OBSESSION</Text></View>
          <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>Des mondes{compact ? ' ' : '\n'}à découvrir.</Text>
          <Text style={styles.heroCopy}>Trouve ton prochain anime. Garde tes favoris. Vis chaque épisode à fond.</Text>
          {!compact ? <View style={styles.heroFoot}><Text style={styles.heroFootText}>✦  Explore des milliers de titres</Text><Text style={styles.heroFootSep}>·</Text><Text style={styles.heroFootText}>Mis à jour avec AniList</Text></View> : null}
        </View>
        {wide && catalog.items[0] ? (
          <View style={[styles.featuredWrap, compact && styles.featuredCompact]}>
            <View style={styles.featuredBack} />
            <Image source={{ uri: catalog.items[0].coverImage.extraLarge || catalog.items[0].coverImage.large || '' }} style={styles.featuredPoster} />
            <LinearGradient colors={['transparent', 'rgba(10,9,20,0.95)']} style={styles.featuredShade} />
            <View style={styles.featuredDetails}><Text style={styles.featuredLabel}>#1 · TENDANCE</Text><Text numberOfLines={1} style={styles.featuredTitle}>{catalog.items[0].title.english || catalog.items[0].title.romaji}</Text><Text style={styles.featuredRating}>★ {catalog.items[0].averageScore ? (catalog.items[0].averageScore / 10).toFixed(1) : '—'} <Text style={styles.featuredMuted}>sur AniList</Text></Text></View>
          </View>
        ) : null}
      </LinearGradient> : null}

      <View style={[styles.catalogLayout, wide && styles.catalogLayoutWide, !wide && styles.mobileCatalogLayout]}>
        <CatalogControls catalog={catalog} desktop={wide} availableHeight={height - (showHero ? (compact ? 240 : 380) : 100)} />
        <View style={[styles.results, !wide && styles.mobileResults]}>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionEyebrow}>{catalog.genre ? `GENRE · ${catalog.genre.toUpperCase()}` : 'LE CATALOGUE'}</Text>
              <Text style={styles.sectionTitle}>{catalog.searchInput ? 'Tes résultats' : 'À découvrir'}</Text>
              <Text style={styles.sectionHint}>{catalog.items.length ? `${catalog.items.length} animes affichés` : 'Les titres les plus populaires du moment'}</Text>
            </View>
            <Text style={styles.liveBadge}>● ANILIST</Text>
          </View>
          {favoriteError ? <Text style={styles.inlineError}>{favoriteError}</Text> : null}

          {catalog.loading ? (
            <View style={styles.loading}><ActivityIndicator color={accent} size="large" /><Text style={styles.message}>Recherche en cours…</Text></View>
          ) : catalog.error ? (
            <View style={styles.messageBox}><Text style={styles.messageTitle}>Le catalogue ne répond pas.</Text><Text style={styles.message}>{catalog.error}</Text><Pressable accessibilityRole="button" onPress={catalog.reload} style={styles.retry}><Text style={styles.retryText}>Réessayer</Text></Pressable></View>
          ) : catalog.items.length === 0 ? (
            <View style={styles.messageBox}><Text style={styles.messageTitle}>Aucun anime trouvé</Text><Text style={styles.message}>Essaie un autre titre ou choisis un autre genre.</Text></View>
          ) : !wide ? (
            <View style={styles.mobileList}>
              {catalog.items.map((item) => (
                <AnimeCard
                  key={item.id}
                  anime={item}
                  wide={false}
                  isFavorite={favorites.some((favorite) => favorite.animeId === item.id)}
                  onFavorite={user ? () => void toggleFavorite(item) : undefined}
                />
              ))}
              {catalog.loadingMore ? <ActivityIndicator color={accent} style={{ padding: 18 }} /> : catalog.hasNextPage ? (
                <Pressable accessibilityRole="button" onPress={() => void catalog.loadMore()} style={styles.loadMoreButton}>
                  <Text style={styles.loadMoreText}>Afficher plus d’animes</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <FlatList
              key={`catalog-grid-${columns}`}
              style={styles.list}
              data={catalog.items}
              keyExtractor={(item) => String(item.id)}
              numColumns={columns}
              columnWrapperStyle={columns > 1 ? styles.gridRow : undefined}
              renderItem={({ item }) => <AnimeCard anime={item} wide={wide} isFavorite={favorites.some((favorite) => favorite.animeId === item.id)} onFavorite={user ? () => void toggleFavorite(item) : undefined} />}
              onEndReached={() => void catalog.loadMore()}
              onEndReachedThreshold={0.45}
              ListFooterComponent={catalog.loadingMore ? <ActivityIndicator color={accent} style={{ padding: 18 }} /> : undefined}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </ScreenFrame>
  );
}

function CatalogControls({ catalog, desktop, availableHeight }: { catalog: ReturnType<typeof useAnimeCatalog>; desktop: boolean; availableHeight: number }) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  return (
    <View style={[styles.filterPanel, desktop && styles.filterPanelDesktop]}>
      <Text style={styles.filterHeading}>Trouver un anime</Text>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput accessibilityLabel="Rechercher un anime" value={catalog.searchInput} onChangeText={catalog.setSearchInput} onSubmitEditing={catalog.submitSearch} placeholder="Ex. Naruto, One Piece…" placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} style={styles.searchInput} returnKeyType="search" />
        {catalog.searchInput ? <Pressable accessibilityRole="button" accessibilityLabel="Effacer la recherche" onPress={() => catalog.setSearchInput('')} style={styles.clearButton}><Text style={styles.clear}>×</Text></Pressable> : null}
      </View>
      <View style={styles.filterRow}>
        <Text style={styles.filterTitle}>GENRES</Text>
        {catalog.genre ? <Pressable accessibilityRole="button" onPress={() => catalog.setGenre(null)} style={styles.resetFilter}><Text style={styles.resetText}>Effacer</Text></Pressable> : null}
      </View>
      {desktop ? (
        <ScrollView style={{ maxHeight: Math.max(100, availableHeight - 170) }} keyboardShouldPersistTaps="always" nestedScrollEnabled>
        <View style={styles.genreColumn}>
          <GenreChip label="Tous les genres" selected={!catalog.genre} vertical onPress={() => catalog.setGenre(null)} />
          {ANIME_GENRES.map((genre) => <GenreChip key={genre} label={genre} selected={catalog.genre === genre} vertical onPress={() => catalog.setGenre(catalog.genre === genre ? null : genre)} />)}
        </View>
        </ScrollView>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" contentContainerStyle={styles.genreRow}>
          <GenreChip label="Tous" selected={!catalog.genre} onPress={() => catalog.setGenre(null)} />
          {ANIME_GENRES.map((genre) => <GenreChip key={genre} label={genre} selected={catalog.genre === genre} onPress={() => catalog.setGenre(catalog.genre === genre ? null : genre)} />)}
        </ScrollView>
      )}
      <View style={styles.filterFooter}><Text style={styles.filterFooterMark}>✦</Text><Text style={styles.filterTip}>Appuie sur un genre pour filtrer les résultats.</Text></View>
    </View>
  );
}

function GenreChip({ label, selected, vertical = false, onPress }: { label: string; selected: boolean; vertical?: boolean; onPress: () => void }) {
  const styles = useThemedStyles(baseStyles);
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [styles.chip, vertical && styles.chipVertical, selected && styles.chipSelected, pressed && styles.chipPressed]}><Text style={[styles.chipText, vertical && styles.chipTextVertical, selected && styles.chipTextSelected]}>{selected ? '✓  ' : ''}{label}</Text></Pressable>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 20, paddingBottom: 8 },
  mobileScreen: { flex: 0, paddingBottom: 52 },
  hero: { minHeight: 225, borderRadius: 25, padding: 20, marginBottom: 22, overflow: 'hidden', justifyContent: 'center' },
  heroWide: { minHeight: 260, paddingHorizontal: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroCompact: { minHeight: 135, paddingVertical: 16, marginBottom: 16 },
  heroGlow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -85, top: -100, backgroundColor: 'rgba(203,144,255,0.14)' },
  heroText: { maxWidth: 500, zIndex: 1 },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: 'rgba(255,255,255,0.09)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  heroDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.mint },
  heroKicker: { color: '#E1D2FF', fontSize: 8, fontWeight: '900', letterSpacing: 1.25 },
  heroTitle: { color: '#fff', fontSize: 35, fontWeight: '900', lineHeight: 38, letterSpacing: -1.1, marginTop: 14 },
  heroTitleCompact: { fontSize: 27, lineHeight: 32, marginTop: 8 },
  heroCopy: { color: '#D1C8E1', fontSize: 12, marginTop: 9, maxWidth: 390, lineHeight: 19 },
  heroFoot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, marginTop: 15 },
  heroFootText: { color: '#D5C9E6', fontSize: 9, fontWeight: '700' },
  heroFootSep: { color: theme.mint, fontSize: 13 },
  featuredWrap: { width: 155, height: 208, marginRight: 36, transform: [{ rotate: '5deg' }], borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', backgroundColor: theme.surfaceRaised, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
  featuredCompact: { width: 95, height: 112, marginRight: 20 },
  featuredBack: { position: 'absolute', width: 145, height: 190, top: 8, left: 18, borderRadius: 16, backgroundColor: 'rgba(220,182,255,0.22)', transform: [{ rotate: '8deg' }] },
  featuredPoster: { width: '100%', height: '100%' },
  featuredShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 95 },
  featuredDetails: { position: 'absolute', left: 12, right: 12, bottom: 11 },
  featuredLabel: { color: theme.mint, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  featuredTitle: { color: '#fff', fontSize: 12, fontWeight: '900', marginTop: 4 },
  featuredRating: { color: theme.yellow, fontSize: 9, fontWeight: '800', marginTop: 4 },
  featuredMuted: { color: '#C6C1D0', fontWeight: '500' },
  catalogLayout: { flex: 1, minHeight: 0 },
  catalogLayoutWide: { flexDirection: 'row', alignItems: 'stretch', gap: 22 },
  mobileCatalogLayout: { flex: 0, flexDirection: 'column', minHeight: 0, paddingBottom: 20 },
  filterPanel: { padding: 14, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#EAE7F0', marginBottom: 18, shadowColor: '#33245C', shadowOpacity: 0.05, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  filterPanelDesktop: { width: 244, flexShrink: 0, alignSelf: 'flex-start', marginBottom: 0, padding: 16 },
  filterHeading: { color: theme.text, fontSize: 15, fontWeight: '900', marginBottom: 12 },
  searchBox: { minHeight: 52, borderRadius: 13, backgroundColor: '#F7F6FA', borderColor: '#ECE9F2', borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 },
  searchIcon: { color: theme.purple, fontSize: 25, marginRight: 10 },
  searchInput: { flex: 1, color: theme.text, fontSize: 14, outlineStyle: 'none' } as any,
  clearButton: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#EAE7F0', alignItems: 'center', justifyContent: 'center' },
  clear: { color: '#605A6E', fontSize: 21, lineHeight: 25 },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 15, marginBottom: 8 },
  filterTitle: { color: '#777382', fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  filterTip: { color: '#777382', fontSize: 10, lineHeight: 15, flex: 1 },
  resetFilter: { paddingHorizontal: 8, paddingVertical: 5 },
  resetText: { color: theme.purple, fontSize: 10, fontWeight: '900' },
  genreRow: { gap: 8, paddingTop: 2, paddingBottom: 2 },
  genreColumn: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 4, rowGap: 4 },
  chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 18, borderWidth: 1, borderColor: '#E7E3ED', backgroundColor: '#FFFFFF', cursor: 'pointer' } as any,
  chipVertical: { width: '48%', alignItems: 'flex-start', borderRadius: 10, borderColor: 'transparent', backgroundColor: 'transparent', paddingHorizontal: 7, minHeight: 35 },
  chipPressed: { transform: [{ scale: 0.96 }] },
  chipSelected: { backgroundColor: '#F0EBFB', borderColor: '#E4DCF6' },
  chipText: { color: '#777382', fontSize: 11, fontWeight: '700' },
  chipTextVertical: { fontSize: 11 },
  chipTextSelected: { color: '#6843C0', fontWeight: '900' },
  filterFooter: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, marginTop: 15, paddingTop: 13, borderTopColor: '#F0EEF3', borderTopWidth: 1 },
  filterFooterMark: { color: theme.purple, fontSize: 11 },
  results: { flex: 1, minWidth: 0, minHeight: 0 },
  mobileResults: { flex: 0, minHeight: 0 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13, marginTop: 0 },
  sectionEyebrow: { color: theme.purple, fontSize: 9, fontWeight: '900', letterSpacing: 1.25, marginBottom: 5 },
  sectionTitle: { color: theme.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.7 },
  sectionHint: { color: '#85818E', fontSize: 10, marginTop: 4 },
  liveBadge: { color: '#21856F', fontSize: 8, fontWeight: '900', letterSpacing: 0.7, backgroundColor: '#E0F5EF', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 12, overflow: 'hidden' },
  list: { flex: 1 },
  listContent: { paddingBottom: 30 },
  mobileList: { width: '100%', flex: 1, paddingBottom: 30 },
  gridRow: { gap: 14, justifyContent: 'flex-start' },
  loading: { padding: 34, alignItems: 'center', gap: 12 },
  messageBox: { backgroundColor: theme.surface, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: theme.border, marginTop: 12 },
  messageTitle: { color: theme.text, fontWeight: '800', fontSize: 15 },
  message: { color: theme.muted, marginTop: 7, fontSize: 13, lineHeight: 19 },
  retry: { alignSelf: 'flex-start', marginTop: 12, padding: 9 },
  retryText: { color: theme.purple, fontWeight: '800' },
  inlineError: { color: '#B83350', backgroundColor: '#FFF0F3', padding: 11, borderRadius: 10, fontSize: 11, marginBottom: 10 },
  loadMoreButton: { alignSelf: 'center', marginTop: 4, marginBottom: 16, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F0EBFB' },
  loadMoreText: { color: '#6843C0', fontSize: 12, fontWeight: '900' },
});
