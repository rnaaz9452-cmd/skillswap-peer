import { useEffect, useState } from 'react';
import { STORAGE_KEY, THEME_STORAGE_KEY } from '../config';
import { createInitialState } from '../data/seedData';
import { SkillSwapState } from '../types';

function loadInitialState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function useSkillSwapStore() {
  const [state, setState] = useState<SkillSwapState>(loadInitialState);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState(fresh);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return {
    state,
    setState,
    theme,
    toggleTheme,
    resetDemoData,
  };
}
