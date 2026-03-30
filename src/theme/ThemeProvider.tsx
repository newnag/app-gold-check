import React, { createContext, useContext } from 'react';
import { Colors, ThemeColors } from './colors';
import { useSettingsStore } from '../store/settingsStore';

interface ThemeContextType {
  colors: ThemeColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: Colors.light,
  isDark: false,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const darkMode = useSettingsStore((s) => s.darkMode);
  const colors = darkMode ? Colors.dark : Colors.light;

  return (
    <ThemeContext.Provider value={{ colors, isDark: darkMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext);
}
