import { describe, expect, it } from 'vitest';
import { clampRating, groupWatchlist, type WatchItem } from './library';

const item = (id: string, status: WatchItem['status']): WatchItem => ({
  id,
  animeId: Number(id),
  title: `Anime ${id}`,
  image: '',
  status,
});

describe('groupWatchlist', () => {
  it('groups entries by display status and drops empty groups', () => {
    const groups = groupWatchlist([item('1', 'CURRENT'), item('2', 'PLANNING'), item('3', 'CURRENT')]);
    expect(groups.map((group) => group.title)).toEqual(['À voir', 'En cours']);
    expect(groups[1].data).toHaveLength(2);
  });
});

describe('clampRating', () => {
  it('rounds ratings and keeps them between 1 and 10', () => {
    expect(clampRating(8.7)).toBe(9);
    expect(clampRating(0)).toBe(1);
    expect(clampRating(12)).toBe(10);
  });
});
