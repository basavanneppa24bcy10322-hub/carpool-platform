import { createTheme, alpha } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00E676',      // Vivid Nature-green
      light: '#69F0AE',
      dark: '#00C853',
      contrastText: '#0a0f1e',
    },
    secondary: {
      main: '#00BCD4',      // Teal accent
      light: '#4DD0E1',
      dark: '#0097A7',
      contrastText: '#ffffff',
    },
    background: {
      default: '#0a0f1e',   // Deep navy
      paper: '#111827',     // Card background
    },
    surface: {
      main: '#1a2235',      // Elevated surface
      card: '#161d2f',
    },
    text: {
      primary: '#F1F5F9',
      secondary: '#94A3B8',
    },
    success: { main: '#00E676' },
    warning: { main: '#FFB74D' },
    error: { main: '#EF5350' },
    info: { main: '#29B6F6' },
    divider: 'rgba(255,255,255,0.08)',
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 50%, #0a1628 100%)',
          minHeight: '100vh',
          scrollbarWidth: 'thin',
          scrollbarColor: '#00E676 #111827',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { background: '#111827' },
          '&::-webkit-scrollbar-thumb': { background: '#00E676', borderRadius: 3 },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '10px 24px',
          fontSize: '0.9rem',
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 4px 20px rgba(0,230,118,0.25)' },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #00E676 0%, #00C853 100%)',
          color: '#0a0f1e',
          '&:hover': {
            background: 'linear-gradient(135deg, #69F0AE 0%, #00E676 100%)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #00BCD4 0%, #0097A7 100%)',
        },
        outlined: {
          borderColor: 'rgba(0,230,118,0.4)',
          '&:hover': { borderColor: '#00E676', backgroundColor: 'rgba(0,230,118,0.08)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(145deg, #111827 0%, #161d2f 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(10px)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 40px rgba(0,230,118,0.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: '#111827',
          border: '1px solid rgba(255,255,255,0.06)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
            '&:hover fieldset': { borderColor: 'rgba(0,230,118,0.4)' },
            '&.Mui-focused fieldset': { borderColor: '#00E676' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
        colorPrimary: {
          background: 'rgba(0,230,118,0.15)',
          color: '#00E676',
          border: '1px solid rgba(0,230,118,0.3)',
        },
        colorSecondary: {
          background: 'rgba(0,188,212,0.15)',
          color: '#00BCD4',
          border: '1px solid rgba(0,188,212,0.3)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(10,15,30,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          boxShadow: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: '#0d1525',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '2px 8px',
          '&.Mui-selected': {
            background: 'rgba(0,230,118,0.12)',
            color: '#00E676',
            '& .MuiListItemIcon-root': { color: '#00E676' },
            '&:hover': { background: 'rgba(0,230,118,0.18)' },
          },
          '&:hover': { background: 'rgba(255,255,255,0.06)' },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #00E676 0%, #00BCD4 100%)',
          color: '#0a0f1e',
          fontWeight: 700,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, background: 'rgba(255,255,255,0.08)' },
        bar: { borderRadius: 4, background: 'linear-gradient(90deg, #00E676, #00BCD4)' },
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: {
          background: '#00E676',
          color: '#0a0f1e',
          fontWeight: 700,
        },
      },
    },
  },
});

export default theme;
