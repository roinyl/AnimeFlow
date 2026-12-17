import React, { useMemo, useState } from 'react';
import { Image, Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ActionButton } from '@/src/components/ActionButton';
import { ScreenFrame } from '@/src/components/ScreenFrame';
import { useApp } from '@/src/context/AppContext';
import { groupWatchlist, WATCH_STATUSES, WATCH_STATUS_LABELS, type WatchItem } from '@/src/models/library';
import { theme } from '@/src/theme';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function WatchlistScreen() {
  const styles = useThemedStyles(baseStyles);
  const { user, watchlist, setWatchStatus, removeWatchItem, syncError } = useApp();
  const [actionError, setActionError] = useState('');
  const sections = useMemo(() => groupWatchlist(watchlist), [watchlist]);

  async function cycleStatus(item: WatchItem) {
    const index = WATCH_STATUSES.indexOf(item.status);
    setActionError('');
    try { await setWatchStatus(item.id, WATCH_STATUSES[(index + 1) % WATCH_STATUSES.length]); }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Impossible de modifier ce statut.'); }
  }

  async function deleteItem(id: string) {
    setActionError('');
    try { await removeWatchItem(id); }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Impossible de supprimer cet anime.'); }
  }

  return (
    <ScreenFrame eyebrow="Ton espace perso" title="Ma watchlist" subtitle="Suis ta progression et retrouve tes séries au même endroit." scroll={false} contentStyle={styles.screen}>
      {!user ? (
        <View style={styles.notice}>
          <Text style={styles.noticeIcon}>◈</Text><Text style={styles.cardTitle}>Connecte-toi pour synchroniser</Text>
          <Text style={styles.copy}>Ta liste sera enregistrée dans ton compte et synchronisée entre le web et ton téléphone.</Text>
          <ActionButton label="Ouvrir mon compte" onPress={() => router.push('/profile')} style={{ marginTop: 16 }} />
        </View>
      ) : syncError ? <Text style={styles.error}>{syncError}</Text> : watchlist.length === 0 ? (
        <View style={styles.notice}><Text style={styles.noticeIcon}>✦</Text><Text style={styles.cardTitle}>Ta prochaine série commence ici</Text><Text style={styles.copy}>Ajoute un anime depuis le catalogue et il apparaîtra dans ta watchlist.</Text><ActionButton label="Explorer le catalogue" onPress={() => router.push('/')} style={{ marginTop: 16 }} /></View>
      ) : (
        <>
        {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderSectionHeader={({ section }) => <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>{section.title}</Text><Text style={styles.count}>{section.data.length.toString().padStart(2, '0')}</Text></View>}
          renderItem={({ item }) => <WatchRow item={item} onCycle={() => void cycleStatus(item)} onDelete={() => void deleteItem(item.id)} />}
        />
        </>
      )}
    </ScreenFrame>
  );
}

function WatchRow({ item, onCycle, onDelete }: { item: WatchItem; onCycle: () => void; onDelete: () => void }) {
  const styles = useThemedStyles(baseStyles);
  return (
    <View style={styles.row}>
      {item.image ? <Image source={{ uri: item.image }} style={styles.poster} /> : <View style={styles.posterFallback}><Text style={styles.noticeIcon}>✦</Text></View>}
      <View style={styles.rowInfo}>
        <Text numberOfLines={2} style={styles.rowTitle}>{item.title}</Text>
        <Text style={styles.status}>{WATCH_STATUS_LABELS[item.status]} · touche pour modifier</Text>
        <Pressable accessibilityRole="button" onPress={onCycle} style={({ pressed }) => [styles.statusButton, pressed && styles.pressed]}><Text style={styles.statusButtonText}>Changer le statut  ↗</Text></Pressable>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Supprimer de la watchlist" onPress={onDelete} style={({ pressed }) => [styles.delete, pressed && styles.pressed]}><Text style={styles.deleteText}>×</Text></Pressable>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1 },
  listContent: { paddingBottom: 28 },
  notice: { maxWidth: 640, width: '100%', backgroundColor: theme.surface, borderRadius: 22, borderColor: theme.border, borderWidth: 1, padding: 26, marginTop: 10, alignItems: 'flex-start', shadowColor: '#30204A', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 7 }, elevation: 2 },
  noticeIcon: { color: theme.purple, fontSize: 28, marginBottom: 8 },
  cardTitle: { color: theme.text, fontSize: 18, fontWeight: '800' },
  copy: { color: theme.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  error: { color: '#B83350', backgroundColor: '#FFF0F3', padding: 12, borderRadius: 10, marginBottom: 8, fontSize: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 11, paddingHorizontal: 2 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: '900' },
  count: { color: theme.purple, fontSize: 11, fontWeight: '900', backgroundColor: '#F0EBFB', overflow: 'hidden', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: theme.surface, borderRadius: 17, borderWidth: 1, borderColor: '#EAE7EF', padding: 11, marginBottom: 10, shadowColor: '#34274E', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  poster: { width: 58, height: 78, borderRadius: 10, backgroundColor: theme.surfaceRaised },
  posterFallback: { width: 58, height: 78, borderRadius: 10, backgroundColor: theme.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowTitle: { color: theme.text, fontSize: 13, fontWeight: '800' },
  status: { color: theme.muted, fontSize: 11, marginTop: 6 },
  statusButton: { alignSelf: 'flex-start', marginTop: 9, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 9, backgroundColor: '#F1ECFC' },
  statusButtonText: { color: '#6843C0', fontSize: 10, fontWeight: '900' },
  delete: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFF0F3', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' } as any,
  deleteText: { color: theme.pink, fontSize: 23, lineHeight: 25 },
  pressed: { opacity: 0.7 },
});
