import type { Anime, AnimePage } from '@/src/models/anime';

const API_URL = 'https://graphql.anilist.co';

const ANIME_FIELDS = `
  id
  title { english romaji native }
  coverImage { large extraLarge }
  bannerImage
  description(asHtml: false)
  averageScore
  episodes
  status
  seasonYear
  genres
  format
  siteUrl
`;

const CATALOG_QUERY = `
  query AnimeCatalog($page: Int!, $perPage: Int!, $search: String, $genres: [String]) {
    Page(page: $page, perPage: $perPage) {
      pageInfo { hasNextPage }
      media(type: ANIME, sort: POPULARITY_DESC, search: $search, genre_in: $genres) {
        ${ANIME_FIELDS}
      }
    }
  }
`;

const DETAIL_QUERY = `
  query AnimeDetails($id: Int!) {
    Media(id: $id, type: ANIME) { ${ANIME_FIELDS} }
  }
`;

type GraphQLError = { message?: string; status?: number };
type GraphQLResponse<T> = { data?: T; errors?: GraphQLError[] };
type CatalogData = { Page: { pageInfo: { hasNextPage: boolean }; media: Anime[] } };
type DetailData = { Media: Anime | null };

async function request<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
  });

  const payload = (await response.json()) as GraphQLResponse<T>;
  if (!response.ok || payload.errors?.length || !payload.data) {
    const message = payload.errors?.[0]?.message;
    if (response.status === 429) {
      throw new Error('AniList limite temporairement les requêtes. Réessaie dans une minute.');
    }
    throw new Error(message || `Erreur AniList (${response.status}).`);
  }
  return payload.data;
}

export async function fetchAnimePage(options: {
  page?: number;
  search?: string;
  genre?: string | null;
} = {}): Promise<AnimePage> {
  const data = await request<CatalogData>(CATALOG_QUERY, {
    page: options.page ?? 1,
    perPage: 24,
    search: options.search?.trim() || null,
    genres: options.genre ? [options.genre] : null,
  });
  return { items: data.Page.media, hasNextPage: data.Page.pageInfo.hasNextPage };
}

export async function fetchAnimeById(id: number): Promise<Anime> {
  const data = await request<DetailData>(DETAIL_QUERY, { id });
  if (!data.Media) throw new Error('Cet anime est introuvable.');
  return data.Media;
}
