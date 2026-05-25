/**
 * useDarkMode.ts
 * Dark mode state persisted to AsyncStorage.
 * Returns current theme colors based on mode.
 */

import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from './theme';

const DARK_MODE_KEY = 'hupilo:darkMode';

export interface ThemeColors {
  bg:     string;
  card:   string;
  text:   string;
  mid:    string;
  light:  string;
  border: string;
  g1:     string;
  g2:     string;
  g3:     string;
  red:    string;
  redBg:  string;
  orange: string;
}

function buildTheme(dark: boolean): ThemeColors {
  if (!dark) {
    return {
      bg:     Colors.bg,
      card:   Colors.card,
      text:   Colors.text,
      mid:    Colors.mid,
      light:  Colors.light,
      border: Colors.border,
      g1:     Colors.g1,
      g2:     Colors.g2,
      g3:     Colors.g3,
      red:    Colors.red,
      redBg:  Colors.redBg,
      orange: Colors.orange,
    };
  }
  return {
    bg:     Colors.dark.bg,
    card:   Colors.dark.card,
    text:   Colors.dark.text,
    mid:    Colors.dark.mid,
    light:  Colors.dark.light,
    border: Colors.dark.border,
    g1:     Colors.g1,
    g2:     Colors.g2,
    g3:     Colors.g3,
    red:    Colors.red,
    redBg:  '#2D0A0E',
    orange: Colors.orange,
  };
}

export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = buildTheme(darkMode);

  useEffect(() => {
    AsyncStorage.getItem(DARK_MODE_KEY)
      .then(v => { if (v === 'true') setDarkMode(true); })
      .catch(() => {});
  }, []);

  const toggle = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await AsyncStorage.setItem(DARK_MODE_KEY, String(next)).catch(() => {});
  };

  return { darkMode, toggle, theme };
}
