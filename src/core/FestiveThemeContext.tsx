import React, { createContext, useContext } from 'react';
import { FestiveThemeId } from './festiveConfig';

const FestiveThemeContext = createContext<FestiveThemeId>('classic');

export const FestiveThemeProvider: React.FC<{
  themeId: FestiveThemeId;
  children: React.ReactNode;
}> = ({ themeId, children }) => (
  <FestiveThemeContext.Provider value={themeId}>{children}</FestiveThemeContext.Provider>
);

export function useFestiveTheme(): FestiveThemeId {
  return useContext(FestiveThemeContext);
}
