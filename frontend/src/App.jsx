import React from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { CssBaseline, Box, Typography, Container, AppBar, Toolbar, IconButton, Tooltip, useMediaQuery, Paper } from '@mui/material'
import { LightMode, DarkMode } from '@mui/icons-material'
import { Toaster } from 'react-hot-toast'
import BotRouter from './components/BotRouter'
import getAppTheme from './theme/theme'

function App() {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const [mode, setMode] = React.useState(() => localStorage.getItem('themeMode') || (prefersDark ? 'dark' : 'light'))
  const theme = React.useMemo(() => createTheme(getAppTheme(mode)), [mode])

  const toggleMode = () => {
    const next = mode === 'light' ? 'dark' : 'light'
    setMode(next)
    localStorage.setItem('themeMode', next)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: theme.palette.mode === 'dark' ? '#1e293b' : '#fff',
            color: theme.palette.mode === 'dark' ? '#fff' : '#000',
          },
          success: {
            iconTheme: {
              primary: theme.palette.success.main,
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: theme.palette.error.main,
              secondary: '#fff',
            },
          },
        }}
      />
      <Router>
        <AppBar position="sticky" color="transparent" elevation={0} sx={{
          backdropFilter: 'saturate(180%) blur(8px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          background: (t) => `linear-gradient(90deg, ${t.palette.primary.main}22, ${t.palette.secondary.main}22)`
        }}>
          <Toolbar sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: -0.2, flexGrow: 1 }}>
              AI Resume Assistant
            </Typography>
            <Tooltip title={mode === 'light' ? 'Switch to dark' : 'Switch to light'}>
              <IconButton color="inherit" onClick={toggleMode}>
                {mode === 'light' ? <DarkMode /> : <LightMode />}
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Box sx={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'flex-start' }}>
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 800, letterSpacing: -0.5 }}>
                Your AI Career Co‑Pilot
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                Build standout resumes, ace interviews, and find your next role faster.
              </Typography>
            </Box>

            <Paper elevation={1} sx={{ height: { xs: '80vh', md: '85vh' }, borderRadius: 3, overflow: 'hidden',
              border: '1px solid', borderColor: 'divider',
              background: (t) => (t.palette.mode === 'dark' ? 'linear-gradient(180deg, rgba(2,6,23,0.3), rgba(2,6,23,0.2))' : 'linear-gradient(180deg, #ffffff, #ffffff)'),
              display: 'flex',
              flexDirection: 'column'
            }}>
              <BotRouter />
            </Paper>
          </Container>
        </Box>
      </Router>
    </ThemeProvider>
  )
}

export default App
