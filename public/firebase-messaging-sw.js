// public/firebase-messaging-sw.js
// ─────────────────────────────────────────────────────────────────────────────
//  Firebase Cloud Messaging service worker.
//  This file MUST be served from the root of your domain (/firebase-messaging-sw.js)
//  so Vite should place it in public/ and it will end up in dist/ after build.
//
//  Replace YOUR_CONFIG values with your actual Firebase project config.
// ─────────────────────────────────────────────────────────────────────────────

importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey:            "AIzaSyBRnKHdVWBuhBoxHK_eR4-B3CRaxZvyeyI",
  authDomain:        "projectos-eeb77.firebaseapp.com",
  projectId:         "projectos-eeb77",
  storageBucket:     "projectos-eeb77.appspot.com",
  messagingSenderId: "816415053465",
  appId:             "PASTE_YOUR_FULL_APP_ID_HERE",
});

const messaging = firebase.messaging();

// ── Background message handler ───────────────────────────────────
// Fires when a push arrives and the app tab is in the background / closed.
messaging.onBackgroundMessage(payload => {
  console.log("[SW] Background push received:", payload);

  const { title, body, icon } = payload.notification || {};
  const { url } = payload.data || {};

  self.registration.showNotification(title || "ProjectOS", {
    body:    body || "You have a new notification.",
    icon:    icon || "/icon-192.png",
    badge:   "/icon-192.png",
    data:    { url: url || "/" },
    actions: [
      { action: "open",    title: "Open ProjectOS" },
      { action: "dismiss", title: "Dismiss"        },
    ],
    requireInteraction: false,
    tag: "projectos-notification",
  });
});

// ── Notification click handler ───────────────────────────────────
self.addEventListener("notificationclick", event => {
  event.notification.close();

  if (event.action === "dismiss") return;

  const url = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(windowClients => {
      // If app is already open, focus it
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus();
        }
      }
      // Otherwise open a new tab
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
