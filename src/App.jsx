import { useEffect, useMemo, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import { router } from './routes';
import { darkTheme, lightTheme } from './assets/styles/theme';
import { clearAuth, verifyToken } from './store/authSlice';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';
import { initPushNotifications } from './services/pushNotifications';

const LoadingFallback = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
    }}
  >
    Loading…
  </div>
);

function App() {
  const dispatch = useDispatch();
  const darkMode = useSelector((state) => state.ui?.darkMode || false);
  const { loading, initialized, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(verifyToken());
  }, [dispatch]);

  useEffect(() => {
    if (user?.id) initPushNotifications();
  }, [user?.id]);

  useEffect(() => {
    const handleUnauthorized = () => dispatch(clearAuth());
    window.addEventListener('sbms:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('sbms:unauthorized', handleUnauthorized);
  }, [dispatch]);

  const theme = useMemo(() => (darkMode ? darkTheme : lightTheme), [darkMode]);

  if (loading && !initialized && !user) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LoadingSpinner fullScreen message="Checking session…" />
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
            toastOptions={{
              duration: 4000,
              style: {
                background: darkMode ? '#2C2C2C' : '#363636',
                color: '#fff',
                fontSize: '14px',
                fontWeight: 500,
                borderRadius: '8px',
                padding: '12px 16px',
              },
              success: { duration: 3000 },
              error: { duration: 5000 },
            }}
          />
        </ThemeProvider>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
