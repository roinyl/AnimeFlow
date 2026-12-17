import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '@/src/services/firebase';

function requireAuth() {
  if (!auth) throw new Error('Firebase n’est pas encore configuré. Consulte le README.');
  return auth;
}

export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(requireAuth(), email.trim(), password);
}

export async function signUp(email: string, password: string, displayName: string) {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
  if (displayName.trim()) await updateProfile(credential.user, { displayName: displayName.trim() });
  return credential;
}

export async function signOutUser() {
  await signOut(requireAuth());
}

// Réauthentification de l'utilisateur
export async function reauthenticateAccount(password: string) {
  const currentAuth = requireAuth();
  const user = currentAuth.currentUser;

  if (!user?.email) {
    throw new Error('Compte utilisateur ou adresse e-mail introuvable.');
  }

  if (!password) {
    throw new Error('Saisis ton mot de passe pour confirmer la suppression.');
  }

  const credential = EmailAuthProvider.credential(user.email, password);
  await reauthenticateWithCredential(user, credential);
}

// Suppression du compte utilisateur
export async function deleteAuthenticatedUser() {
  const user = requireAuth().currentUser;
  if (!user) throw new Error('Aucun utilisateur connecté.');
  await deleteUser(user);
}
