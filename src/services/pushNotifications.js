import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { store } from '../store';
import { addRealtimeNotification } from '../store/notificationSlice';
import { communicationService } from './sbms';

/**
 * Firebase Cloud Messaging registration for the administration console.
 *
 * Uses the same Firebase project as the web client but registers the device
 * with `platform: 'admin'`. Foreground messages feed the Redux inbox and
 * background messages are rendered by `firebase-messaging-sw.js`.
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

let startedForUser = null;

function hasWebConfig() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

function dispatchForegroundMessage(message) {
  const notification = message.notification || {};
  const data = message.data || {};
  const id = data.notification_id || message.messageId || `push-${Date.now()}`;

  store.dispatch(
    addRealtimeNotification({
      id,
      type: data.type || 'system',
      title_en: notification.title || data.title_en || '',
      title_am: data.title_am || '',
      body_en: notification.body || data.body_en || '',
      body_am: data.body_am || '',
      data,
      is_read: 0,
      read_at: null,
      created_at: new Date().toISOString(),
    }),
  );

  if (typeof window !== 'undefined' && window.Notification?.permission === 'granted') {
    try {
      new window.Notification(notification.title || 'ServiceBook', {
        body: notification.body || '',
        icon: '/icon.png',
        badge: '/icon.png',
        data,
      });
    } catch {
      // Some browsers only allow notifications from a service worker.
    }
  }
}

export async function initPushNotifications() {
  if (!hasWebConfig()) return;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  const user = store.getState().auth?.user;
  if (!user?.id) return;
  if (startedForUser === user.id) return;

  try {
    const supported = await isSupported();
    if (!supported) return;

    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const messaging = getMessaging(app);

    const registration = await navigator.serviceWorker.register(
      '/firebase-messaging-sw.js',
    );

    const permission = await window.Notification?.requestPermission?.();
    if (permission === 'denied') return;

    if (!vapidKey) {
      console.warn('VITE_FIREBASE_VAPID_KEY is not set; web push token skipped.');
      return;
    }

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });
    if (!token) return;

    await communicationService.registerDevice({
      push_token: token,
      platform: 'admin',
      app_version: import.meta.env.VITE_APP_VERSION || undefined,
    });

    onMessage(messaging, dispatchForegroundMessage);
    startedForUser = user.id;
  } catch (error) {
    console.warn('Web push notifications unavailable:', error?.message || error);
  }
}

export default initPushNotifications;
