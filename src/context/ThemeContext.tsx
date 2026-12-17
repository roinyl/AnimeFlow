import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type ColorMode = 'light' | 'dark';
const STORAGE_KEY = '@animeflow/color-mode';

type ThemeContextValue = {
  mode: ColorMode;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({ mode: 'light', toggleMode: () => {} });

export function AppThemeProvider({ children }: React.PropsWithChildren) {
  const [mode, setMode] = useState<ColorMode>('light');
  const changedByUser = useRef(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (mounted && !changedByUser.current && (saved === 'light' || saved === 'dark')) setMode(saved);
    }).catch(() => {
      // Continue with the default theme if storage is unavailable.
    });
    return () => { mounted = false; };
  }, []);

  const toggleMode = useCallback(() => {
    changedByUser.current = true;
    const next = mode === 'light' ? 'dark' : 'light';
    setMode(next);
    void AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, [mode]);

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
