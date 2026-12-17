export type WatchStatus = 'PLANNING' | 'CURRENT' | 'COMPLETED' | 'PAUSED' | 'DROPPED';

export const WATCH_STATUSES: WatchStatus[] = ['PLANNING', 'CURRENT', 'COMPLETED', 'PAUSED', 'DROPPED'];

export const WATCH_STATUS_LABELS: Record<WatchStatus, string> = {
  PLANNING: 'À voir',
  CURRENT: 'En cours',
  COMPLETED: 'Terminés',
  PAUSED: 'En pause',
  DROPPED: 'Abandonnés',
};

export type AnimeLibraryBase = {
  id: string;
  animeId: number;
  title: string;
  image: string;
  createdAt?: unknown;
};

export type Favorite = AnimeLibraryBase & {
  note: string;
};

export type WatchItem = AnimeLibraryBase & {
  status: WatchStatus;
};

export type AnimeReview = AnimeLibraryBase & {
  rating: number;
  body: string;
  updatedAt?: unknown;
};

export function groupWatchlist(items: WatchItem[]) {
  return WATCH_STATUSES.map((status) => ({
    title: WATCH_STATUS_LABELS[status],
    status,
    data: items.filter((item) => item.status === status),
  })).filter((section) => section.data.length > 0);
}

export function clampRating(rating: number): number {
  return Math.max(1, Math.min(10, Math.round(rating)));
}
