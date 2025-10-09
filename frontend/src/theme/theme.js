import { alpha } from '@mui/material/styles';

export const getAppTheme = (mode = 'light') => {
  const isDark = mode === 'dark';

  return {
    palette: {
      mode,
      primary: { 
        main: isDark ? '#a1b5a3' : '#78866b',
        light: '#c5d5c7',
        dark: '#5a6653',
        contrastText: '#ffffff'
      },
      secondary: { 
        main: isDark ? '#c5d5c7' : '#9fb09f',
        light: '#e8f0e8',
        dark: '#78866b'
      },
      success: { main: '#6f9278' },
      warning: { main: '#d4a76a' },
      error: { main: '#d47a7a' },
      background: {
        default: isDark ? '#0c0f0d' : '#fafaf9',
        paper: isDark ? '#1a1d1a' : '#ffffff',
      },
      divider: isDark ? 'rgba(161, 181, 163, 0.1)' : 'rgba(120, 134, 107, 0.08)',
      text: {
        primary: isDark ? '#f5f5f4' : '#0a0a0a',
        secondary: isDark ? 'rgba(245, 245, 244, 0.7)' : 'rgba(10, 10, 10, 0.6)',
      },
    },
    typography: {
      fontFamily: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
      ].join(','),
      h1: { fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontWeight: 700, letterSpacing: '-0.01em' },
      h3: { fontWeight: 600, letterSpacing: '-0.01em' },
      h4: { fontWeight: 600, letterSpacing: '-0.005em' },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { fontWeight: 500, textTransform: 'none', letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 500 },
      body1: { lineHeight: 1.6, letterSpacing: '-0.005em' },
      body2: { lineHeight: 1.5, letterSpacing: '-0.005em' },
    },
    shape: { borderRadius: 8 },
    shadows: [
      'none',
      '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
      '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
      '0 2px 6px -1px rgba(0, 0, 0, 0.06)',
      '0 4px 8px -2px rgba(0, 0, 0, 0.08)',
      '0 6px 12px -2px rgba(0, 0, 0, 0.1)',
      '0 8px 16px -4px rgba(0, 0, 0, 0.12)',
      '0 10px 20px -4px rgba(0, 0, 0, 0.14)',
      '0 12px 24px -6px rgba(0, 0, 0, 0.16)',
      '0 14px 28px -6px rgba(0, 0, 0, 0.18)',
      '0 16px 32px -8px rgba(0, 0, 0, 0.2)',
      ...Array(14).fill('0 20px 40px -8px rgba(0, 0, 0, 0.22)')
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            scrollbarColor: isDark ? '#4a5568 #1a202c' : '#cbd5e0 #f7fafc',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            padding: '8px 16px',
            fontWeight: 500,
            fontSize: '0.875rem',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          },
          contained: {
            border: '1px solid',
            borderColor: 'transparent',
            '&:hover': {
              transform: 'translateY(-1px)',
              transition: 'all 0.2s ease',
            },
          },
          outlined: {
            borderWidth: '1.5px',
            '&:hover': {
              borderWidth: '1.5px',
              backgroundColor: isDark ? 'rgba(161, 181, 163, 0.04)' : 'rgba(120, 134, 107, 0.04)',
            },
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${isDark ? 'rgba(161, 181, 163, 0.08)' : 'rgba(120, 134, 107, 0.08)'}`,
          },
          elevation1: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
          },
          elevation2: {
            boxShadow: '0 2px 6px -1px rgba(0, 0, 0, 0.06)',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            border: `1px solid ${isDark ? 'rgba(161, 181, 163, 0.08)' : 'rgba(120, 134, 107, 0.08)'}`,
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            transition: 'all 0.2s ease',
            '&:hover': {
              boxShadow: '0 4px 8px -2px rgba(0, 0, 0, 0.08)',
              transform: 'translateY(-2px)',
            },
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
        },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 6,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.8)',
              '& fieldset': {
                borderColor: isDark ? 'rgba(161, 181, 163, 0.15)' : 'rgba(120, 134, 107, 0.15)',
                borderWidth: '1.5px',
              },
              '&:hover fieldset': {
                borderColor: isDark ? 'rgba(161, 181, 163, 0.3)' : 'rgba(120, 134, 107, 0.3)',
              },
              '&.Mui-focused fieldset': {
                borderWidth: '1.5px',
              },
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500,
            fontSize: '0.8125rem',
            height: 28,
            border: `1px solid ${isDark ? 'rgba(161, 181, 163, 0.15)' : 'rgba(120, 134, 107, 0.15)'}`,
          },
          filled: {
            backgroundColor: isDark ? 'rgba(161, 181, 163, 0.12)' : 'rgba(120, 134, 107, 0.08)',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: `1px solid ${isDark ? 'rgba(161, 181, 163, 0.08)' : 'rgba(120, 134, 107, 0.08)'}`,
            backgroundColor: isDark ? '#1a1d1a' : '#ffffff',
          },
        },
      },
    },
  };
};

export default getAppTheme;
