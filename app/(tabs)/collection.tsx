import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ActionButton } from '@/src/components/ActionButton';
import { ScreenFrame } from '@/src/components/ScreenFrame';
import { useApp } from '@/src/context/AppContext';
import type { AnimeReview, Favorite } from '@/src/models/library';
import { theme } from '@/src/theme';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function CollectionScreen() {
  const styles = useThemedStyles(baseStyles);
  const { user, favorites, reviews, editFavorite, removeFavorite, editReview, removeReview } = useApp();
  return (
    <ScreenFrame eyebrow="Tes sélections" title="Ma collection" subtitle="Tes favoris et tes avis, réunis dans une bibliothèque privée.">
      {!user ? <View style={styles.empty}><Text style={styles.emptyIcon}>♡</Text><Text style={styles.itemTitle}>Ta collection t’attend</Text><Text style={styles.copy}>Connecte-toi pour enregistrer des favoris, écrire des avis et les retrouver partout.</Text><ActionButton label="Me connecter" onPress={() => router.push('/profile')} style={{ marginTop: 16 }} /></View> : null}
      {user ? <>
        <SectionTitle title="Favoris" count={favorites.length} />
        {favorites.length ? favorites.map((item) => <FavoriteRow key={item.id} item={item} onSave={(note) => editFavorite(item.id, note)} onDelete={() => removeFavorite(item.id)} />) : <Text style={styles.emptyText}>Pas encore de favoris. Ajoute-en avec le cœur sur une fiche anime.</Text>}
        <SectionTitle title="Mes avis" count={reviews.length} />
        {reviews.length ? reviews.map((item) => <ReviewRow key={item.id} item={item} onSave={(rating, body) => editReview(item.id, rating, body)} onDelete={() => removeReview(item.id)} />) : <Text style={styles.emptyText}>Aucun avis pour le moment. Écris ton premier avis depuis une fiche anime.</Text>}
      </> : null}
    </ScreenFrame>
  );
}

function SectionTitle({ title, count }: { title: string; count: number }) {
  const styles = useThemedStyles(baseStyles);
  return <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.count}>{count}</Text></View>;
}

function FavoriteRow({ item, onSave, onDelete }: { item: Favorite; onSave: (note: string) => Promise<void>; onDelete: () => Promise<void> }) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  const [note, setNote] = useState(item.note || '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  async function save() { setError(''); try { await onSave(note); setSaved(true); setTimeout(() => setSaved(false), 1200); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Modification impossible.'); } }
  async function remove() { setError(''); try { await onDelete(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Suppression impossible.'); } }
  return (
    <View style={styles.card}>
      {item.image ? <Image source={{ uri: item.image }} style={styles.poster} /> : null}
      <View style={styles.cardBody}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <TextInput value={note} onChangeText={setNote} placeholder="Ajouter une note personnelle…" placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} style={styles.input} />
        <View style={styles.actions}><Pressable accessibilityRole="button" onPress={() => void save()} style={styles.action}><Text style={styles.actionText}>{saved ? 'Enregistré ✓' : 'Modifier la note'}</Text></Pressable><Pressable accessibilityRole="button" onPress={() => void remove()} style={styles.action}><Text style={styles.deleteText}>Retirer</Text></Pressable></View>
        {error ? <Text style={styles.rowError}>{error}</Text> : null}
      </View>
    </View>
  );
}

function ReviewRow({ item, onSave, onDelete }: { item: AnimeReview; onSave: (rating: number, body: string) => Promise<void>; onDelete: () => Promise<void> }) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  const [rating, setRating] = useState(String(item.rating));
  const [body, setBody] = useState(item.body);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  async function save() { setError(''); try { await onSave(Number(rating) || 1, body); setSaved(true); setTimeout(() => setSaved(false), 1200); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Modification impossible.'); } }
  async function remove() { setError(''); try { await onDelete(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Suppression impossible.'); } }
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewTop}><Text style={styles.itemTitle}>{item.title}</Text><Text style={styles.stars}>★ {item.rating}/10</Text></View>
      <TextInput value={rating} onChangeText={setRating} keyboardType="number-pad" placeholder="Note /10" placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} style={styles.ratingInput} />
      <TextInput value={body} onChangeText={setBody} multiline placeholder="Ton avis…" placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} style={[styles.input, styles.multiline]} />
      <View style={styles.actions}><Pressable accessibilityRole="button" onPress={() => void save()} style={styles.action}><Text style={styles.actionText}>{saved ? 'Enregistré ✓' : 'Modifier'}</Text></Pressable><Pressable accessibilityRole="button" onPress={() => void remove()} style={styles.action}><Text style={styles.deleteText}>Supprimer</Text></Pressable></View>
      {error ? <Text style={styles.rowError}>{error}</Text> : null}
    </View>
  );
}

const baseStyles = StyleSheet.create({
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, marginBottom: 13 },
  sectionTitle: { color: theme.text, fontSize: 20, fontWeight: '900', letterSpacing: -0.4 },
  count: { color: theme.purple, fontSize: 11, fontWeight: '900', backgroundColor: '#F0EBFB', overflow: 'hidden', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
  empty: { maxWidth: 640, width: '100%', backgroundColor: theme.surface, borderRadius: 22, borderWidth: 1, borderColor: theme.border, padding: 26, marginBottom: 24, shadowColor: '#30204A', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 7 }, elevation: 2 },
  emptyIcon: { color: theme.pink, fontSize: 34, marginBottom: 8 },
  copy: { color: theme.muted, fontSize: 13, lineHeight: 20, marginTop: 6 },
  emptyText: { color: theme.muted, fontSize: 13, lineHeight: 20, marginBottom: 24, backgroundColor: '#FFFFFF', padding: 18, borderRadius: 15, borderWidth: 1, borderColor: theme.border },
  card: { flexDirection: 'row', gap: 15, padding: 13, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: '#EAE7EF', marginBottom: 11, shadowColor: '#34274E', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  poster: { width: 76, height: 102, borderRadius: 12, backgroundColor: theme.surfaceRaised },
  cardBody: { flex: 1 },
  itemTitle: { color: theme.text, fontSize: 14, fontWeight: '800' },
  input: { color: theme.text, backgroundColor: '#F8F7FA', borderColor: '#EAE7EF', borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, marginTop: 9, outlineStyle: 'none' } as any,
  actions: { flexDirection: 'row', gap: 16, marginTop: 7 },
  action: { paddingVertical: 7, paddingHorizontal: 2, cursor: 'pointer' } as any,
  actionText: { color: theme.purple, fontSize: 11, fontWeight: '900' },
  deleteText: { color: theme.pink, fontSize: 11, fontWeight: '800' },
  rowError: { color: '#B83350', fontSize: 11, marginTop: 6 },
  reviewCard: { padding: 17, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: '#EAE7EF', marginBottom: 11, shadowColor: '#34274E', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  stars: { color: theme.yellow, fontSize: 11, fontWeight: '800' },
  ratingInput: { width: 85, color: theme.text, backgroundColor: '#F8F7FA', borderColor: '#EAE7EF', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 12, marginTop: 10, outlineStyle: 'none' } as any,
  multiline: { minHeight: 75, textAlignVertical: 'top' },
});
