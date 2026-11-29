import { createTheme } from '@mui/material/styles';

// Common typography configuration
const typography = {
  fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  h1: {
    fontSize: '2.5rem',
    fontWeight: 600,
    lineHeight: 1.2
  },
  h2: {
    fontSize: '2rem',
    fontWeight: 600,
    lineHeight: 1.3
  },
  h3: {
    fontSize: '1.75rem',
    fontWeight: 600,
    lineHeight: 1.3
  },
  h4: {
    fontSize: '1.5rem',
    fontWeight: 600,
    lineHeight: 1.4
  },
  h5: {
    fontSize: '1.25rem',
    fontWeight: 600,
    lineHeight: 1.4
  },
  h6: {
    fontSize: '1rem',
    fontWeight: 600,
    lineHeight: 1.5
  },
  subtitle1: {
    fontSize: '1rem',
    fontWeight: 500,
    lineHeight: 1.5
  },
  subtitle2: {
    fontSize: '0.875rem',
    fontWeight: 500,
    lineHeight: 1.5
  },
  body1: {
    fontSize: '1rem',
    lineHeight: 1.5
  },
  body2: {
    fontSize: '0.875rem',
    lineHeight: 1.5
  },
  button: {
    textTransform: 'none',
    fontWeight: 500,
    fontSize: '0.875rem'
  },
  caption: {
    fontSize: '0.75rem',
    lineHeight: 1.5
  },
  overline: {
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    lineHeight: 2
  }
};

// Common shape configuration
const shape = {
  borderRadius: 8
};

// Common spacing configuration
const spacing = 8;

// Common breakpoints - Responsive design breakpoints
// xs: Mobile devices (0-599px)
// sm: Tablets portrait (600-959px)
// md: Tablets landscape / Small desktops (960-1279px)
// lg: Desktops (1280-1919px)
// xl: Large desktops (1920px+)
const breakpoints = {
  values: {
    xs: 0,      // Mobile
    sm: 600,    // Tablet portrait
    md: 960,    // Tablet landscape / Small desktop
    lg: 1280,   // Desktop
    xl: 1920    // Large desktop
  }
};

// Light theme configuration
export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1D61E7',
      light: '#4B8BF5',
      dark: '#1549B8',
      contrastText: '#FFFFFF'
    },
    secondary: {
      main: '#3852B4',
      light: '#6B8FF4',
      dark: '#1E3A8A',
      contrastText: '#FFFFFF'
    },
    success: {
      main: '#2E7D32',
      light: '#4CAF50',
      dark: '#1B5E20',
      contrastText: '#FFFFFF'
    },
    warning: {
      main: '#F59E0B',
      light: '#FBB03B',
      dark: '#D97706',
      contrastText: '#FFFFFF'
    },
    error: {
      main: '#DC2626',
      light: '#EF4444',
      dark: '#B91C1C',
      contrastText: '#FFFFFF'
    },
    info: {
      main: '#0288D1',
      light: '#03A9F4',
      dark: '#01579B',
      contrastText: '#FFFFFF'
    },
    background: {
      default: '#F8F9FA',
      paper: '#FFFFFF'
    },
    text: {
      primary: '#0f172a',
      secondary: '#64748b',
      disabled: '#94a3b8'
    },
    divider: '#e2e8f0',
    action: {
      active: '#1D61E7',
      hover: 'rgba(29, 97, 231, 0.04)',
      selected: 'rgba(29, 97, 231, 0.08)',
      disabled: 'rgba(0, 0, 0, 0.26)',
      disabledBackground: 'rgba(0, 0, 0, 0.12)'
    }
  },
  typography,
  shape,
  spacing,
  breakpoints,
  shadows: [
    'none',
    '0 1px 2px rgba(0,0,0,0.05)',
    '0 1px 3px rgba(0,0,0,0.12)',
    '0 2px 4px rgba(0,0,0,0.12)',
    '0 4px 6px rgba(0,0,0,0.12)',
    '0 5px 10px rgba(0,0,0,0.12)',
    '0 6px 12px rgba(0,0,0,0.12)',
    '0 8px 16px rgba(0,0,0,0.12)',
    '0 10px 20px rgba(0,0,0,0.12)',
    '0 12px 24px rgba(0,0,0,0.12)',
    '0 14px 28px rgba(0,0,0,0.12)',
    '0 16px 32px rgba(0,0,0,0.12)',
    '0 18px 36px rgba(0,0,0,0.12)',
    '0 20px 40px rgba(0,0,0,0.12)',
    '0 22px 44px rgba(0,0,0,0.12)',
    '0 24px 48px rgba(0,0,0,0.12)',
    '0 26px 52px rgba(0,0,0,0.12)',
    '0 28px 56px rgba(0,0,0,0.12)',
    '0 30px 60px rgba(0,0,0,0.12)',
    '0 32px 64px rgba(0,0,0,0.12)',
    '0 34px 68px rgba(0,0,0,0.12)',
    '0 36px 72px rgba(0,0,0,0.12)',
    '0 38px 76px rgba(0,0,0,0.12)',
    '0 40px 80px rgba(0,0,0,0.12)',
    '0 42px 84px rgba(0,0,0,0.12)'
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 500
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
          }
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px'
          }
        },
        sizeSmall: {
          padding: '6px 12px',
          fontSize: '0.8125rem'
        },
        sizeLarge: {
          padding: '10px 20px',
          fontSize: '0.9375rem'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
          borderRadius: 12,
          border: '1px solid #e2e8f0'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
        },
        elevation2: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.12)'
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: '#F8F9FA',
          color: '#0f172a',
          borderBottom: '2px solid #e2e8f0'
        },
        root: {
          borderBottom: '1px solid #e2e8f0'
        }
      }
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#f8fafc'
          }
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#1D61E7'
            }
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: '1px solid #e2e8f0'
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
        }
      }
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#0f172a',
          fontSize: '0.75rem'
        }
      }
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    }
  }
});

// Dark theme configuration
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1D61E7',
      light: '#4B8BF5',
      dark: '#1549B8',
      contrastText: '#FFFFFF'
    },
    secondary: {
      main: '#3852B4',
      light: '#6B8FF4',
      dark: '#1E3A8A',
      contrastText: '#FFFFFF'
    },
    success: {
      main: '#4CAF50',
      light: '#66BB6A',
      dark: '#2E7D32',
      contrastText: '#FFFFFF'
    },
    warning: {
      main: '#FBB03B',
      light: '#FFC870',
      dark: '#F59E0B',
      contrastText: '#000000'
    },
    error: {
      main: '#EF4444',
      light: '#F87171',
      dark: '#DC2626',
      contrastText: '#FFFFFF'
    },
    info: {
      main: '#03A9F4',
      light: '#4FC3F7',
      dark: '#0288D1',
      contrastText: '#FFFFFF'
    },
    background: {
      default: '#020617',
      paper: '#0f172a'
    },
    text: {
      primary: '#f1f5f9',
      secondary: '#94a3b8',
      disabled: '#64748b'
    },
    divider: '#334155',
    action: {
      active: '#4B8BF5',
      hover: 'rgba(29, 97, 231, 0.08)',
      selected: 'rgba(29, 97, 231, 0.16)',
      disabled: 'rgba(255, 255, 255, 0.3)',
      disabledBackground: 'rgba(255, 255, 255, 0.12)'
    }
  },
  typography,
  shape,
  spacing,
  breakpoints,
  shadows: [
    'none',
    '0 1px 2px rgba(0,0,0,0.3)',
    '0 1px 3px rgba(0,0,0,0.4)',
    '0 2px 4px rgba(0,0,0,0.4)',
    '0 4px 6px rgba(0,0,0,0.4)',
    '0 5px 10px rgba(0,0,0,0.4)',
    '0 6px 12px rgba(0,0,0,0.4)',
    '0 8px 16px rgba(0,0,0,0.4)',
    '0 10px 20px rgba(0,0,0,0.4)',
    '0 12px 24px rgba(0,0,0,0.4)',
    '0 14px 28px rgba(0,0,0,0.4)',
    '0 16px 32px rgba(0,0,0,0.4)',
    '0 18px 36px rgba(0,0,0,0.4)',
    '0 20px 40px rgba(0,0,0,0.4)',
    '0 22px 44px rgba(0,0,0,0.4)',
    '0 24px 48px rgba(0,0,0,0.4)',
    '0 26px 52px rgba(0,0,0,0.4)',
    '0 28px 56px rgba(0,0,0,0.4)',
    '0 30px 60px rgba(0,0,0,0.4)',
    '0 32px 64px rgba(0,0,0,0.4)',
    '0 34px 68px rgba(0,0,0,0.4)',
    '0 36px 72px rgba(0,0,0,0.4)',
    '0 38px 76px rgba(0,0,0,0.4)',
    '0 40px 80px rgba(0,0,0,0.4)',
    '0 42px 84px rgba(0,0,0,0.4)'
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          fontWeight: 500
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)'
          }
        },
        outlined: {
          borderWidth: '1.5px',
          '&:hover': {
            borderWidth: '1.5px',
            backgroundColor: 'rgba(29, 97, 231, 0.08)'
          }
        },
        sizeSmall: {
          padding: '6px 12px',
          fontSize: '0.8125rem'
        },
        sizeLarge: {
          padding: '10px 20px',
          fontSize: '0.9375rem'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          borderRadius: 12,
          border: '1px solid #334155',
          backgroundImage: 'none'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)'
        },
        elevation2: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.4)'
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: '#1e293b',
          color: '#f1f5f9',
          borderBottom: '2px solid #334155'
        },
        root: {
          borderBottom: '1px solid #334155'
        }
      }
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#1e293b'
          }
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#4B8BF5'
            }
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: '1px solid #334155',
          backgroundImage: 'none'
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          backgroundImage: 'none'
        }
      }
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1e293b',
          fontSize: '0.75rem'
        }
      }
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    }
  }
});

// Helper function to get theme based on mode
export const getTheme = (mode) => {
  return mode === 'dark' ? darkTheme : lightTheme;
};
