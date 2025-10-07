import { alpha } from '@mui/material/styles';

export const getAppTheme = (mode = 'light') => {
  const isDark = mode === 'dark';

  return {
    palette: {
      mode,
      primary: { main: isDark ? '#8b93ff' : '#6366f1' },
      secondary: { main: isDark ? '#67e8f9' : '#06b6d4' },
      success: { main: '#22c55e' },
      warning: { main: '#f59e0b' },
      error: { main: '#ef4444' },
      background: {
        default: isDark ? '#0b1224' : '#f6f8fb',
        paper: isDark ? '#0f172a' : '#ffffff',
      },
      divider: isDark ? alpha('#ffffff', 0.08) : alpha('#0f172a', 0.12),
      text: {
        primary: isDark ? '#f8fafc' : '#0f172a',
        secondary: isDark ? alpha('#e2e8f0', 0.8) : alpha('#334155', 0.8),
      },
    },
    typography: {
      fontFamily: ['Inter', 'Plus Jakarta Sans', 'ui-sans-serif', 'system-ui', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'].join(', '),
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 700 },
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      button: { fontWeight: 600, textTransform: 'none' },
      subtitle1: { fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    shadows: [
      'none',
      '0px 1px 2px rgba(2,6,23,0.06), 0px 1px 1px rgba(2,6,23,0.04)',
      '0px 2px 4px rgba(2,6,23,0.08), 0px 1px 1px rgba(2,6,23,0.04)',
      '0px 4px 8px rgba(2,6,23,0.10), 0px 2px 2px rgba(2,6,23,0.04)',
      '0px 10px 20px rgba(2,6,23,0.12), 0px 3px 6px rgba(2,6,23,0.06)',
      ...Array(20).fill('0px 16px 32px rgba(2,6,23,0.16), 0px 4px 8px rgba(2,6,23,0.06)')
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: 'none',
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10 },
          containedPrimary: {
            boxShadow: '0 6px 18px rgba(99,102,241,0.35)',
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: 8 } },
      },
      MuiCard: {
        styleOverrides: { root: { borderRadius: 16 } },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
      },
    },
  };
};

export default getAppTheme;
