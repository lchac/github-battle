import React from 'react';
import { ETheme, ThemeType } from '../types/global';

const ThemeContext = React.createContext<ThemeType>(ETheme.light)

export default ThemeContext
export const ThemeConsumer = ThemeContext.Consumer
export const ThemeProvider = ThemeContext.Provider