import { onAuthStateChanged, type User } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Anime } from '@/src/models/anime';
import type { AnimeReview, Favorite, WatchItem, WatchStatus } from '@/src/models/library';
import {
  deleteFavorite,
  deleteReview,
  deleteWatchItem,
  saveFavorite,
  saveReview,
  saveWatchItem,
  subscribeFavorites,
  subscribeReviews,
  subscribeWatchlist,
  updateFavorite,
  updateReview,
  updateWatchItem,
} from '@/src/services/libraryService';
import { auth, firebaseConfigured } from '@/src/services/firebase';

type AppContextValue = {
  user: User | null;
  authReady: boolean;
  favorites: Favorite[];
  watchlist: WatchItem[];
  reviews: AnimeReview[];
  syncError: string | null;
  addFavorite: (anime: Anime) => Promise<void>;
  editFavorite: (id: string, note: string) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  addWatchItem: (anime: Anime, status?: WatchStatus) => Promise<void>;
  setWatchStatus: (id: string, status: WatchStatus) => Promise<void>;
  removeWatchItem: (id: string) => Promise<void>;
  addReview: (anime: Anime, rating: number, body: string, existingId?: string) => Promise<void>;
  editReview: (id: string, rating: number, body: string) => Promise<void>;
  removeReview: (id: string) => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [watchlist, setWatchlist] = useState<WatchItem[]>([]);
  const [reviews, setReviews] = useState<AnimeReview[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [dataUserId, setDataUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    }, (error) => {
      setSyncError(error.message);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    if (!user) return;

    const onError = (error: Error) => setSyncError(error.message);
    const ready = new Set<string>();
    const markReady = () => {
      if (ready.size === 3) setDataUserId(user.uid);
    };
    const unsubscribers = [
      subscribeFavorites(user.uid, (items) => { setFavorites(items); ready.add('favorites'); markReady(); }, onError),
      subscribeWatchlist(user.uid, (items) => { setWatchlist(items); ready.add('watchlist'); markReady(); }, onError),
      subscribeReviews(user.uid, (items) => { setReviews(items); ready.add('reviews'); markReady(); }, onError),
    ];
    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [user]);

  const requireUser = useCallback(() => {
    if (!user) throw new Error(firebaseConfigured ? 'Connecte-toi pour enregistrer tes données.' : 'Configure Firebase en suivant le README.');
    return user.uid;
  }, [user]);

  const value = useMemo<AppContextValue>(() => ({
    user,
    authReady,
    favorites: user?.uid === dataUserId ? favorites : [],
    watchlist: user?.uid === dataUserId ? watchlist : [],
    reviews: user?.uid === dataUserId ? reviews : [],
    syncError,
    addFavorite: (anime) => saveFavorite(requireUser(), anime),
    editFavorite: (id, note) => updateFavorite(requireUser(), id, note),
    removeFavorite: (id) => deleteFavorite(requireUser(), id),
    addWatchItem: (anime, status) => saveWatchItem(requireUser(), anime, status),
    setWatchStatus: (id, status) => updateWatchItem(requireUser(), id, status),
    removeWatchItem: (id) => deleteWatchItem(requireUser(), id),
    addReview: (anime, rating, body, existingId) => saveReview(requireUser(), anime, rating, body, existingId),
    editReview: (id, rating, body) => updateReview(requireUser(), id, rating, body),
    removeReview: (id) => deleteReview(requireUser(), id),
  }), [authReady, dataUserId, favorites, requireUser, reviews, syncError, user, watchlist]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp doit être utilisé dans AppProvider.');
  return context;
}
