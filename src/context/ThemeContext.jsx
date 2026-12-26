import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'flowkeep-theme';
const SCENE_STORAGE_KEY = 'flowkeep-city-3d';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return 'light';
}

function getInitialCityBackdrop() {
  if (typeof window === 'undefined') return true;
  const stored = localStorage.getItem(SCENE_STORAGE_KEY);
  if (stored === 'false') return false;
  return true;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [cityBackdrop, setCityBackdrop] = useState(getInitialCityBackdrop);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(SCENE_STORAGE_KEY, String(cityBackdrop));
  }, [cityBackdrop]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleCityBackdrop = () => {
    setCityBackdrop((prev) => !prev);
  };

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme, cityBackdrop, setCityBackdrop, toggleCityBackdrop }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
