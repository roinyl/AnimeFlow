import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type { Anime } from '@/src/models/anime';
import { animeToLibraryEntry } from '@/src/models/anime';
import type { AnimeReview, Favorite, WatchItem, WatchStatus } from '@/src/models/library';
import { clampRating } from '@/src/models/library';
import { auth, db } from '@/src/services/firebase';

export type LibraryCollection = 'favorites' | 'watchlist' | 'reviews';

type CollectionItem = Favorite | WatchItem | AnimeReview;
type Listener<T> = (items: T[]) => void;

function userCollection(uid: string, name: LibraryCollection) {
  if (!db) throw new Error('Firebase n’est pas encore configuré. Consulte le README.');
  return collection(db, 'users', uid, name);
}

function subscribeTo<T extends CollectionItem>(
  uid: string,
  name: LibraryCollection,
  listener: Listener<T>,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userCollection(uid, name),
    (snapshot) => listener(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as T)),
    (error) => onError(error),
  );
}

export const subscribeFavorites = (uid: string, listener: Listener<Favorite>, onError: (error: Error) => void) =>
  subscribeTo(uid, 'favorites', listener, onError);
export const subscribeWatchlist = (uid: string, listener: Listener<WatchItem>, onError: (error: Error) => void) =>
  subscribeTo(uid, 'watchlist', listener, onError);
export const subscribeReviews = (uid: string, listener: Listener<AnimeReview>, onError: (error: Error) => void) =>
  subscribeTo(uid, 'reviews', listener, onError);

export async function readCollection<T extends CollectionItem>(uid: string, name: LibraryCollection): Promise<T[]> {
  const snapshot = await getDocs(userCollection(uid, name));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as T);
}

export async function saveFavorite(uid: string, anime: Anime, note = '') {
  const entry = animeToLibraryEntry(anime);
  await setDoc(doc(userCollection(uid, 'favorites'), String(anime.id)), {
    ...entry,
    note,
    createdAt: new Date().toISOString(),
  });
}

export async function updateFavorite(uid: string, id: string, note: string) {
  await updateDoc(doc(userCollection(uid, 'favorites'), id), { note });
}

export async function deleteFavorite(uid: string, id: string) {
  await deleteDoc(doc(userCollection(uid, 'favorites'), id));
}

export async function saveWatchItem(uid: string, anime: Anime, status: WatchStatus = 'PLANNING') {
  const entry = animeToLibraryEntry(anime);
  await setDoc(doc(userCollection(uid, 'watchlist'), String(anime.id)), {
    ...entry,
    status,
    createdAt: new Date().toISOString(),
  });
}

export async function updateWatchItem(uid: string, id: string, status: WatchStatus) {
  await updateDoc(doc(userCollection(uid, 'watchlist'), id), { status });
}

export async function deleteWatchItem(uid: string, id: string) {
  await deleteDoc(doc(userCollection(uid, 'watchlist'), id));
}

export async function saveReview(
  uid: string,
  anime: Anime,
  rating: number,
  body: string,
  existingId?: string,
) {
  const entry = animeToLibraryEntry(anime);
  await setDoc(doc(userCollection(uid, 'reviews'), existingId || String(anime.id)), {
    ...entry,
    rating: clampRating(rating),
    body,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateReview(uid: string, id: string, rating: number, body: string) {
  await updateDoc(doc(userCollection(uid, 'reviews'), id), {
    rating: clampRating(rating),
    body,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteReview(uid: string, id: string) {
  await deleteDoc(doc(userCollection(uid, 'reviews'), id));
}

export async function deleteUserLibrary(uid: string) {
  if (!auth?.currentUser) throw new Error('Aucun utilisateur connecté.');
  if (auth.currentUser.uid !== uid) throw new Error('Tu ne peux supprimer que tes propres données.');

  const names: LibraryCollection[] = ['favorites', 'watchlist', 'reviews'];

  for (const name of names) {
    const snapshot = await getDocs(userCollection(uid, name));
    await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)));
  }
}
