export type Anime = {
  id: number;
  title: {
    english: string | null;
    romaji: string;
    native: string | null;
  };
  coverImage: {
    large: string | null;
    extraLarge: string | null;
  };
  bannerImage: string | null;
  description: string | null;
  averageScore: number | null;
  episodes: number | null;
  status: string | null;
  seasonYear: number | null;
  genres: string[];
  format: string | null;
  siteUrl: string | null;
};

export type AnimePage = {
  items: Anime[];
  hasNextPage: boolean;
};

export function animeTitle(anime: Pick<Anime, 'title'>): string {
  return anime.title.english || anime.title.romaji || anime.title.native || 'Anime sans titre';
}

export function animeToLibraryEntry(anime: Anime) {
  return {
    animeId: anime.id,
    title: animeTitle(anime),
    image: anime.coverImage.extraLarge || anime.coverImage.large || '',
  };
}
