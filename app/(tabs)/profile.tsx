import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/src/components/ActionButton';
import { ScreenFrame } from '@/src/components/ScreenFrame';
import { useApp } from '@/src/context/AppContext';
import { deleteAuthenticatedUser, reauthenticateAccount, signIn, signOutUser, signUp } from '@/src/services/authService';
import { deleteUserLibrary } from '@/src/services/libraryService';
import { firebaseConfigured } from '@/src/services/firebase';
import { theme } from '@/src/theme';
import { useAppTheme } from '@/src/context/ThemeContext';
import { useThemedStyles } from '@/src/useThemedStyles';

export default function ProfileScreen() {
  const styles = useThemedStyles(baseStyles);
  const { user, authReady, favorites, watchlist, reviews } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit() {
    setBusy(true); setError(''); setMessage('');
    try {
      if (isSignUp) await signUp(email, password, name);
      else await signIn(email, password);
      setMessage(isSignUp ? 'Compte créé. Bienvenue !' : 'Connexion réussie.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Une erreur est survenue.');
    } finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true); setError('');
    try { await signOutUser(); setMessage('Tu es déconnecté.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Déconnexion impossible.'); }
    finally { setBusy(false); }
  }

  async function removeAccount() {
    if (!user) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await reauthenticateAccount(deletePassword);
      await deleteUserLibrary(user.uid);
      await deleteAuthenticatedUser();
      setConfirmDelete(false);
      setDeletePassword('');
      setMessage('Ton compte et tes données ont été supprimés.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Suppression du compte impossible.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScreenFrame eyebrow="Ton profil" title={user ? 'Salut, ' + (user.displayName || 'otaku') : 'Ton compte'} subtitle="Connecte-toi pour garder tes listes et tes avis synchronisés.">
      {!firebaseConfigured ? (
        <View style={styles.configNotice}>
          <Text style={styles.configIcon}>!</Text>
          <View style={styles.configCopy}><Text style={styles.configTitle}>Connexion Firebase à finaliser</Text><Text style={styles.copy}>Le formulaire est prêt. Ajoute la configuration dans .env pour activer les comptes et les sauvegardes (guide dans README).</Text></View>
        </View>
      ) : null}
      {!authReady && firebaseConfigured ? <ActivityIndicator color={theme.mint} style={{ marginTop: 32 }} /> : user ? (
        <View style={styles.panel}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(user.displayName || user.email || 'A').slice(0, 1).toUpperCase()}</Text></View>
          <Text style={styles.panelTitle}>{user.displayName || 'Mon espace anime'}</Text><Text style={styles.copy}>{user.email}</Text>
          <View style={styles.stats}><Stat label="Favoris" value={favorites.length} /><Stat label="À voir" value={watchlist.length} /><Stat label="Avis" value={reviews.length} /></View>
          <ActionButton label="Me déconnecter" secondary busy={busy} onPress={() => void logout()} style={{ marginTop: 22 }} />

          {confirmDelete ? (
            <View style={styles.deletePanel}>
              <Text style={styles.deleteTitle}>Supprimer définitivement ton compte ?</Text>
              <Text style={styles.deleteCopy}>Cette action supprimera tes favoris, ta watchlist, tes avis et ton compte.</Text>
              <Field label="Mot de passe" value={deletePassword} onChangeText={setDeletePassword} placeholder="Confirme avec ton mot de passe" secureTextEntry />
              <ActionButton label="Supprimer mon compte" busy={busy} onPress={() => void removeAccount()} style={styles.deleteButton} />
              <Pressable onPress={() => { setConfirmDelete(false); setDeletePassword(''); setError(''); }} style={styles.cancelDelete}>
                <Text style={styles.cancelDeleteText}>Annuler</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => { setConfirmDelete(true); setError(''); setMessage(''); }} style={styles.deleteLink}>
              <Text style={styles.deleteLinkText}>Supprimer mon compte</Text>
            </Pressable>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      ) : (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>{isSignUp ? 'Créer un compte' : 'Ravi de te revoir'}</Text>
          <Text style={styles.copy}>Une connexion suffit pour retrouver tes données sur tous tes appareils.</Text>
          {isSignUp ? <Field label="Pseudo" value={name} onChangeText={setName} placeholder="Ton pseudo" /> : null}
          <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="toi@exemple.fr" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Mot de passe" value={password} onChangeText={setPassword} placeholder="6 caractères minimum" secureTextEntry />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {message ? <Text style={styles.success}>{message}</Text> : null}
          <ActionButton label={isSignUp ? 'Créer mon compte' : 'Se connecter'} onPress={() => void submit()} busy={busy} style={{ marginTop: 17 }} />
          <Pressable onPress={() => { setIsSignUp(!isSignUp); setError(''); setMessage(''); }} style={styles.switch}>
            <Text style={styles.switchText}>{isSignUp ? 'Déjà inscrit·e ? Se connecter' : 'Nouveau ici ? Créer un compte'}</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.footer}>AnimeFlow · Catalogue alimenté par AniList</Text>
    </ScreenFrame>
  );
}

function Field({ label, ...props }: React.ComponentProps<typeof TextInput> & { label: string }) {
  const styles = useThemedStyles(baseStyles);
  const { mode } = useAppTheme();
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput {...props} placeholderTextColor={mode === 'dark' ? '#A6A5B6' : theme.muted} style={styles.input} /></View>;
}

function Stat({ label, value }: { label: string; value: number }) {
  const styles = useThemedStyles(baseStyles);
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const baseStyles = StyleSheet.create({
  configNotice: { maxWidth: 560, width: '100%', alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, marginBottom: 14, borderRadius: 16, backgroundColor: '#FFF8E9', borderWidth: 1, borderColor: '#F1E2BE' },
  configIcon: { color: '#A96818', fontSize: 15, fontWeight: '900', width: 25, height: 25, textAlign: 'center', textAlignVertical: 'center', borderRadius: 13, backgroundColor: '#F8E7C3', overflow: 'hidden' },
  configCopy: { flex: 1 },
  configTitle: { color: '#694719', fontSize: 12, fontWeight: '900' },
  panel: { maxWidth: 560, width: '100%', alignSelf: 'center', padding: 28, borderRadius: 23, backgroundColor: theme.surface, borderWidth: 1, borderColor: '#EAE7EF', shadowColor: '#34274E', shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 7 }, elevation: 2 },
  icon: { color: theme.purple, fontSize: 30, marginBottom: 10 },
  panelTitle: { color: theme.text, fontSize: 20, fontWeight: '900' },
  copy: { color: theme.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 13 },
  check: { color: theme.mint, fontWeight: '900' },
  checkText: { color: theme.text, fontSize: 12 },
  avatar: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#F0EAFB', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatarText: { color: theme.purple, fontSize: 24, fontWeight: '900' },
  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },
  stat: { flex: 1, padding: 13, borderRadius: 13, backgroundColor: '#F7F5FA', borderWidth: 1, borderColor: '#EFECF3' },
  statValue: { color: theme.mint, fontSize: 20, fontWeight: '900' },
  statLabel: { color: theme.muted, fontSize: 10, marginTop: 3 },
  field: { marginTop: 17 },
  fieldLabel: { color: '#4C4755', fontSize: 11, fontWeight: '800', marginBottom: 7 },
  input: { minHeight: 48, color: theme.text, backgroundColor: '#FAF9FC', borderWidth: 1, borderColor: '#E7E3ED', borderRadius: 12, paddingHorizontal: 13, fontSize: 13, outlineStyle: 'none' } as any,
  error: { color: '#C43858', marginTop: 12, fontSize: 12 },
  success: { color: theme.mint, marginTop: 12, fontSize: 12 },
  switch: { alignSelf: 'center', padding: 14, marginTop: 4, cursor: 'pointer' } as any,
  switchText: { color: theme.purple, fontSize: 12, fontWeight: '800' },
  deleteLink: { alignSelf: 'center', padding: 14, marginTop: 6 },
  deleteLinkText: { color: theme.pink, fontSize: 12, fontWeight: '800' },
  deletePanel: { marginTop: 18, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#F1C8D2', backgroundColor: '#FFF7F9' },
  deleteTitle: { color: '#A72D4A', fontSize: 14, fontWeight: '900' },
  deleteCopy: { color: '#805465', fontSize: 12, lineHeight: 18, marginTop: 6 },
  deleteButton: { marginTop: 14 },
  cancelDelete: { alignSelf: 'center', padding: 12, marginTop: 4 },
  cancelDeleteText: { color: theme.muted, fontSize: 12, fontWeight: '800' },
  footer: { color: '#8C8895', fontSize: 10, textAlign: 'center', marginTop: 26 },
});
