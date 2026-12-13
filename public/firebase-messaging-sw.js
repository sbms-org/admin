/* Firebase Cloud Messaging service worker for the administration console. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBuk1gO3KubKXBM5LP-q53YhbPEVpG3ycA',
  authDomain: 'servicebook-6160c.firebaseapp.com',
  projectId: 'servicebook-6160c',
  storageBucket: 'servicebook-6160c.firebasestorage.app',
  messagingSenderId: '724000150972',
  appId: '1:724000150972:web:bf5d06da7f38b12537c7b9',
  measurementId: 'G-YQ23WPQ5SK',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title_en || 'ServiceBook';
  const options = {
    body: notification.body || data.body_en || '',
    icon: '/icon.png',
    badge: '/icon.png',
    data,
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = event.notification.data?.path || '/';
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            client.navigate(path);
            return client.focus();
          }
        }
        if (self.clients.openWindow) return self.clients.openWindow(path);
        return undefined;
      }),
  );
});
