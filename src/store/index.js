import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import userReducer from './userSlice';
import productReducer from './productSlice';
import orderReducer from './orderSlice';
import uiReducer from './uiSlice';
import dashboardReducer from './dashboardSlice';
import categoryReducer from './categorySlice';
import featureProductReducer from './featureProductSlice';
import pharmacySubscriptionReducer from './pharmacySubscriptionSlice';
import notificationReducer from './notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
    products: productReducer,
    orders: orderReducer,
    ui: uiReducer,
    dashboard: dashboardReducer,
    categories: categoryReducer,
    featureProduct: featureProductReducer,
    pharmacySubscription: pharmacySubscriptionReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serializable check
        ignoredActions: ['ui/setModal', 'ui/addNotification'],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['ui.modals']
      }
    }),
  devTools: process.env.NODE_ENV !== 'production' && {
    name: 'ServiceBook Portal v1.0.0',
    trace: true,
    traceLimit: 25,
    maxAge: 50,
    features: {
      pause: true,
      lock: true,
      persist: true,
      export: true,
      import: 'custom',
      jump: true,
      skip: true,
      reorder: true,
      dispatch: true,
      test: true
    },
    actionSanitizer: (action) => {
      // Sanitize sensitive data from actions
      if (action.type === 'auth/login/fulfilled' || action.type === 'auth/login/pending') {
        return {
          ...action,
          payload: action.payload ? { ...action.payload, password: '***REDACTED***' } : action.payload
        };
      }
      return action;
    },
    stateSanitizer: (state) => {
      // Sanitize sensitive data from state
      if (state.auth && state.auth.token) {
        return {
          ...state,
          auth: {
            ...state.auth,
            token: '***REDACTED***'
          }
        };
      }
      return state;
    }
  }
});
