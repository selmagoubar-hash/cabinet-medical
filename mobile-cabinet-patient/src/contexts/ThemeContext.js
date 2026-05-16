import React, { createContext, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from '../utils/colors';

const defaultTheme = {
  mode: 'light',
  resolvedMode: 'light',
  colors: lightColors,
  setMode: () => {},
  toggleMode: () => {},
};

const ThemeContext = createContext(defaultTheme);

export const AppThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState('system');
  const resolvedMode = mode === 'system' ? systemScheme || 'light' : mode;
  const colors = resolvedMode === 'dark' ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      mode,
      resolvedMode,
      colors,
      setMode,
      toggleMode: () => setMode(resolvedMode === 'dark' ? 'light' : 'dark'),
    }),
    [mode, resolvedMode, colors]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const ThemeProvider = AppThemeProvider;

export const useAppTheme = () => useContext(ThemeContext) || defaultTheme;
