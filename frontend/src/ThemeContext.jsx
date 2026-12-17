import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

const readPreference = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const savePreference = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The app can still run when browser storage is disabled or unavailable.
  }
};

const getInitialTheme = () => {
  const savedTheme = readPreference('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    savePreference('theme', theme);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
