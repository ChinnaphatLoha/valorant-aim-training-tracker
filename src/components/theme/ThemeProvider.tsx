'use client';

import { ReactNode } from 'react';
import { CssBaseline } from '@mui/material';
import { ThemeProvider as MUIThemeProvider, createTheme } from '@mui/material/styles';

const colors = {
  background: '#0b0c10',
  canvas: '#101116',
  panel: '#15171d',
  panelRaised: '#1a1d24',
  border: '#2a2e38',
  borderStrong: '#3a3f4d',
  text: '#f4f4f5',
  muted: '#a1a6b3',
  faint: '#717786',
  red: '#ff4655',
  redDark: '#d73848',
  teal: '#24d6b5',
  green: '#46d782',
  amber: '#f4b95b',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: colors.red,
      light: '#ff6d78',
      dark: colors.redDark,
    },
    secondary: {
      main: colors.teal,
      light: '#61ead3',
      dark: '#0f9f89',
    },
    background: {
      default: colors.background,
      paper: colors.panel,
    },
    text: {
      primary: colors.text,
      secondary: colors.muted,
    },
    divider: colors.border,
    success: {
      main: colors.green,
    },
    warning: {
      main: colors.amber,
    },
    error: {
      main: colors.red,
    },
  },
  typography: {
    fontFamily:
      '"Inter", "Inter var", "SF Pro Display", "SF Pro Text", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '3.5rem',
      fontWeight: 800,
      lineHeight: 1,
      letterSpacing: 0,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: 0,
    },
    h3: {
      fontSize: '1.55rem',
      fontWeight: 800,
      lineHeight: 1.18,
      letterSpacing: 0,
    },
    h4: {
      fontSize: '1.25rem',
      fontWeight: 750,
      lineHeight: 1.24,
      letterSpacing: 0,
    },
    h5: {
      fontWeight: 750,
      lineHeight: 1.25,
      letterSpacing: 0,
    },
    h6: {
      fontWeight: 750,
      lineHeight: 1.3,
      letterSpacing: 0,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.65,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.55,
    },
    button: {
      fontWeight: 750,
      letterSpacing: 0,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.background,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 750,
          borderRadius: '6px',
          minHeight: 40,
          paddingInline: 18,
        },
        contained: {
          background: `linear-gradient(180deg, ${colors.red} 0%, ${colors.redDark} 100%)`,
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 12px 28px rgba(255, 70, 85, 0.2)',
          '&:hover': {
            background: `linear-gradient(180deg, #ff5967 0%, ${colors.redDark} 100%)`,
            boxShadow: '0 14px 32px rgba(255, 70, 85, 0.26)',
          },
          '&.Mui-disabled': {
            background: '#363a44',
            color: '#858b98',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: colors.borderStrong,
          color: colors.text,
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          '&:hover': {
            borderColor: colors.red,
            backgroundColor: 'rgba(255, 70, 85, 0.08)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: `1px solid ${colors.border}`,
          borderRadius: 8,
          backgroundColor: colors.panel,
          backgroundImage: 'none',
          boxShadow: '0 18px 48px rgba(0, 0, 0, 0.18)',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 24,
          '&:last-child': {
            paddingBottom: 24,
          },
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: '20px 24px 8px',
        },
        title: {
          color: colors.text,
          fontSize: '0.98rem',
          fontWeight: 800,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: '#101218',
          transition: 'border-color 160ms ease, background-color 160ms ease',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.border,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.borderStrong,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.red,
            borderWidth: 1,
          },
          '&.Mui-disabled': {
            backgroundColor: '#111217',
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: colors.muted,
          '&.Mui-focused': {
            color: colors.text,
          },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          color: colors.faint,
          marginLeft: 0,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 48,
        },
        indicator: {
          height: 2,
          borderRadius: 2,
          backgroundColor: colors.red,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 48,
          color: colors.muted,
          fontWeight: 750,
          textTransform: 'none',
          '&.Mui-selected': {
            color: colors.text,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: colors.border,
          color: colors.text,
        },
        head: {
          color: colors.muted,
          fontSize: '0.76rem',
          fontWeight: 800,
          textTransform: 'uppercase',
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.panel,
          backgroundImage: 'none',
          '&:before': {
            display: 'none',
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${colors.border}`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: `1px solid ${colors.border}`,
          backgroundColor: colors.panel,
          backgroundImage: 'none',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: colors.canvas,
          backgroundImage: 'none',
          borderColor: colors.border,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: colors.border,
        },
      },
    },
  },
  shape: {
    borderRadius: 6,
  },
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <MUIThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </MUIThemeProvider>
  );
}
