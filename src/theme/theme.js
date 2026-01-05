import { MD3LightTheme as DefaultTheme } from 'react-native-paper';

export const paperTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    // Back to the earlier (default-style) purple palette
    primary: '#6750A4',
    secondary: '#625B71',
    tertiary: '#7D5260',
    background: '#FFFBFE',
    surface: '#FFFFFF',
    surfaceVariant: '#E7E0EC',
    onSurface: '#1C1B1F',
    outline: '#79747E',
    error: '#B3261E',
  },
};
