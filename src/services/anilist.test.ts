import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchAnimePage } from './anilist';

const anime = {
  id: 20,
  title: { english: 'Naruto', romaji: 'NARUTO', native: null },
  coverImage: { large: 'poster.jpg', extraLarge: 'poster-large.jpg' },
  bannerImage: null,
  description: null,
  averageScore: 80,
  episodes: 220,
  status: 'FINISHED',
  seasonYear: 2002,
  genres: ['Action'],
  format: 'TV',
  siteUrl: 'https://anilist.co/anime/20',
};

afterEach(() => vi.unstubAllGlobals());

describe('fetchAnimePage', () => {
  it('sends search and genre filters to AniList and returns typed results', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { Page: { pageInfo: { hasNextPage: true }, media: [anime] } } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchAnimePage({ page: 2, search: ' Naruto ', genre: 'Action' });
    const request = JSON.parse(fetchMock.mock.calls[0][1].body as string) as { variables: Record<string, unknown> };

    expect(fetchMock.mock.calls[0][0]).toBe('https://graphql.anilist.co');
    expect(request.variables).toEqual({ page: 2, perPage: 24, search: 'Naruto', genres: ['Action'] });
    expect(result.items[0].id).toBe(20);
    expect(result.hasNextPage).toBe(true);
  });

  it('returns a useful message when AniList rate-limits the app', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ errors: [{ message: 'Too many requests', status: 429 }] }),
    }));

    await expect(fetchAnimePage()).rejects.toThrow('Réessaie dans une minute');
  });
});
