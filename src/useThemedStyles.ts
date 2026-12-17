import { useMemo } from 'react';
import { useAppTheme } from './context/ThemeContext';

// Translate the shared light palette and legacy accents into matching dark surfaces.
// White text on posters and primary buttons is intentionally left unchanged.
const darkBackgrounds: Record<string, string> = {
  '#F6F5F9': '#0E101B', '#FFFFFF': '#181B2A', '#EFEDF4': '#252839',
  '#F7F6FA': '#111420', '#F8F7FA': '#111420', '#FAF9FC': '#111420', '#F7F5FA': '#202334',
  '#F1ECFC': '#302545', '#F0EBFB': '#302545', '#F0EAFB': '#302545', '#F1ECFA': '#302545',
  '#EAE7F0': '#333547', '#E0F5EF': '#153E38', '#FFF0F3': '#452533',
  '#FFF8E9': '#39301F', '#F8E7C3': '#514023',
};
const darkBorders: Record<string, string> = {
  '#E8E5EF': '#303344', '#EBE9F0': '#303344', '#EAE7F0': '#303344', '#EAE7EF': '#303344',
  '#ECE9F2': '#303344', '#E7E3ED': '#303344', '#EFECF3': '#303344', '#F0EEF3': '#303344',
  '#E4DCF6': '#51406F', '#DDD1F5': '#51406F', '#F1E2BE': '#665331',
};
const darkText: Record<string, string> = {
  '#211D2B': '#F2F0FA', '#797584': '#A6A5B6', '#7547E8': '#BDA8FF',
  '#23A88B': '#76D7BD', '#E95783': '#FF91AF', '#D68C26': '#FFC77C',
  '#777382': '#A6A5B6', '#85818E': '#9E9BAB', '#9692A0': '#A6A5B6', '#8C8895': '#A6A5B6',
  '#3A3545': '#F2F0FA', '#4C4755': '#D3D0DF', '#504B5B': '#D3D0DF', '#5D5967': '#C3C0CE',
  '#605A6E': '#D3D0DF', '#6843C0': '#D1BEFF', '#6846A8': '#D1BEFF', '#21856F': '#76D7BD',
  '#694719': '#FFDA9A', '#A96818': '#FFC77C', '#B83350': '#FF9CB3', '#C43858': '#FF9CB3',
};

function recolorStyle(style: unknown): unknown {
  if (!style || typeof style !== 'object' || Array.isArray(style)) return style;
  return Object.fromEntries(Object.entries(style).map(([property, value]) => {
    if (typeof value !== 'string') return [property, value];
    const color = value.toUpperCase();
    if (property === 'color') return [property, darkText[color] ?? value];
    if (property === 'backgroundColor') return [property, darkBackgrounds[color] ?? value];
    if (property.toLowerCase().includes('border') && property.toLowerCase().includes('color')) {
      return [property, darkBorders[color] ?? value];
    }
    return [property, value];
  }));
}

export function useThemedStyles<T extends object>(lightStyles: T): T {
  const { mode } = useAppTheme();
  return useMemo(() => {
    if (mode === 'light') return lightStyles;
    return Object.fromEntries(Object.entries(lightStyles).map(([key, style]) => [key, recolorStyle(style)])) as T;
  }, [lightStyles, mode]);
}
