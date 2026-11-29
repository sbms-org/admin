import { useMemo, useEffect, Suspense } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import { router } from './routes';
import { lightTheme, darkTheme } from './assets/styles/theme';
import { verifyToken } from './store/authSlice';
import { supabase } from './services/supabase';
import { initializeChapaKeys } from './services/chapa';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';

// Loading component
const LoadingFallback = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f5f5f5'
  }}>
    <div>Loading...</div>
  </div>
);

function App() {
  const dispatch = useDispatch();

  // Initialize Chapa keys from localStorage on app start
  useEffect(() => {
    initializeChapaKeys();
  }, []);

  // Get dark mode state from Redux
  const darkMode = useSelector((state) => state?.ui?.darkMode || false);
  const { loading, isAuthenticated, user } = useSelector((state) => state?.auth || { loading: false, isAuthenticated: false });

  // Handle Supabase Auth State Changes - this handles session persistence properly
  useEffect(() => {
    // Get initial session first to check if user is already authenticated
    const checkInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // We have a valid session, dispatch verify to get full profile
        dispatch(verifyToken());
      } else {
        // No session, just update Redux state
        dispatch(verifyToken());
      }
    };

    checkInitialSession();

    // Listen for auth changes (sign in, sign out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Supabase Auth Event:', event, session ? 'with session' : 'no session');
      
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          dispatch(verifyToken());
        }
      } else if (event === 'SIGNED_OUT') {
        // Clear local state immediately when signed out
        dispatch({ type: 'auth/clearAuth' });
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [dispatch]);

  // Memoize theme to prevent unnecessary re-renders
  const theme = useMemo(() => {
    return darkMode ? darkTheme : lightTheme;
  }, [darkMode]);

  // Show loading only on initial app load when we haven't checked session yet
  const isInitialLoad = loading && !user;
  
  if (isInitialLoad) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoadingSpinner fullScreen message="Checking session..." />
      </ThemeProvider>
    );
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <RouterProvider router={router} />
          <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          containerStyle={{
            top: 80, // Below header
          }}
          toastOptions={{
            duration: 4000,
            style: {
              background: darkMode ? '#2C2C2C' : '#363636',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 500,
              borderRadius: '8px',
              padding: '12px 16px',
              boxShadow: darkMode
                ? '0 4px 12px rgba(0, 0, 0, 0.5)'
                : '0 4px 12px rgba(0, 0, 0, 0.15)',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4CAF50',
                secondary: '#fff',
              },
              style: {
                background: darkMode ? '#1B5E20' : '#4CAF50',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#DC2626',
                secondary: '#fff',
              },
              style: {
                background: darkMode ? '#B71C1C' : '#DC2626',
              },
            },
            loading: {
              iconTheme: {
                primary: darkMode ? '#90CAF9' : '#2196F3',
                secondary: '#fff',
              },
            },
}}
          />
        </ThemeProvider>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
