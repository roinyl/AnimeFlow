import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Anime } from '../models/anime';
import { AnimeCard } from './AnimeCard';

vi.mock('expo-router', () => ({ router: { push: vi.fn() } }));
vi.mock('../useThemedStyles', () => ({ useThemedStyles: <T,>(styles: T): T => styles }));
vi.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
}));
vi.mock('react-native', () => ({
  Image: () => <img alt="" />,
  View: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children }: React.PropsWithChildren) => <span>{children}</span>,
  Pressable: ({ children, accessibilityLabel }: React.PropsWithChildren<{ accessibilityLabel?: string }>) => (
    <button aria-label={accessibilityLabel}>{children}</button>
  ),
  StyleSheet: { create: <T,>(styles: T): T => styles },
}));

const anime: Anime = {
  id: 20,
  title: { english: 'Naruto', romaji: 'NARUTO', native: null },
  coverImage: { large: null, extraLarge: null },
  bannerImage: null,
  description: null,
  averageScore: 80,
  episodes: 220,
  status: 'FINISHED',
  seasonYear: 2002,
  genres: ['Action'],
  format: 'TV',
  siteUrl: null,
};

describe('AnimeCard', () => {
  it.each([true, false])('sépare le bouton de la fiche du favori (wide=%s)', (wide) => {
    const html = renderToStaticMarkup(<AnimeCard anime={anime} wide={wide} onFavorite={() => {}} />);
    const firstButton = html.indexOf('<button');
    const firstClose = html.indexOf('</button>', firstButton);
    const secondButton = html.indexOf('<button', firstButton + 1);

    expect(firstButton).toBeGreaterThanOrEqual(0);
    expect(firstClose).toBeGreaterThan(firstButton);
    expect(secondButton).toBeGreaterThan(firstClose);
    expect(html).toContain('aria-label="Ajouter aux favoris"');
  });
});
