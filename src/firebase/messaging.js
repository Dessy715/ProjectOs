import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./config";

// ─────────────────────────────────────────────────────────────────────────────
//  VAPID key — get this from:
//  Firebase Console → Project Settings → Cloud Messaging
//  → Web Push certificates → Generate key pair → copy the Key pair value
// ─────────────────────────────────────────────────────────────────────────────
const VAPID_KEY = "YOUR_VAPID_KEY_HERE";

const WS = "workspaces/main";

let messagingInstance = null;

const getMessagingInstance = () => {
  if (!messagingInstance) messagingInstance = getMessaging();
  return messagingInstance;
};

/**
 * Request push notification permission and save the FCM token to Firestore.
 *
 * @param {string} memberId  — current user's member ID
 * @returns {Promise<"granted"|"denied"|"unsupported">}
 */
export const initPushNotifications = async (memberId) => {
  // FCM requires HTTPS (or localhost)
  if (!("Notification" in window)) return "unsupported";
  if (!("serviceWorker" in navigator)) return "unsupported";

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return "denied";

    const sw = await navigator.serviceWorker.register("/firebase-messaging-sw.js");

    const token = await getToken(getMessagingInstance(), {
      vapidKey:            VAPID_KEY,
      serviceWorkerRegistration: sw,
    });

    if (token && memberId) {
      // Persist token — Cloud Function reads this to send push
      await updateDoc(doc(db, `${WS}/members`, memberId), { fcmToken: token });
      console.log("[FCM] Token saved ✓", token.slice(0, 16) + "…");
    }

    return "granted";
  } catch (err) {
    console.error("[FCM] initPushNotifications failed:", err);
    return "denied";
  }
};

/**
 * Listen for push messages while the app is in the FOREGROUND.
 * (Background messages are handled by the service worker.)
 *
 * @param {function} onNotification  — called with the payload
 * @returns unsubscribe function
 */
export const onForegroundMessage = (onNotification) => {
  try {
    return onMessage(getMessagingInstance(), payload => {
      console.log("[FCM] Foreground message:", payload);
      onNotification(payload);
    });
  } catch (err) {
    console.error("[FCM] onForegroundMessage failed to subscribe:", err);
    return () => {};
  }
};
