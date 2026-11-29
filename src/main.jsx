import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';
import ErrorBoundary from './components/common/ErrorBoundary';
import './assets/styles/global.css';

// Global error handler
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Clear invalid tokens on startup
try {
  const token = localStorage.getItem('token');
  if (token) {
    // Validate token format
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.warn('Invalid token format, clearing...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
} catch (error) {
  console.error('Error validating token:', error);
  localStorage.clear();
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <App />
      </Provider>
    </ErrorBoundary>
  </React.StrictMode>
);
