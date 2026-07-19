import { useState, useEffect, useCallback } from "react";
import {
  collection, query, where, orderBy, onSnapshot,
  doc, updateDoc, writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { initPushNotifications, onForegroundMessage } from "../firebase/messaging";
import { uid, now } from "../utils";

const WS  = "workspaces/main";
const COL = `${WS}/notifications`;

/**
 * Per-user real-time notifications + push init.
 *
 * @param {string|null} memberId
 * @returns { notifications, unread, notify, markRead, markAllRead,
 *            pushStatus, requestPush, toast }
 */
const useNotifications = (memberId) => {
  const [notifications, setNotifications] = useState([]);
  const [pushStatus,    setPushStatus]    = useState("idle"); // idle | requesting | granted | denied | unsupported
  const [toast,         setToast]         = useState(null);   // { title, message, type } | null

  // ── Toast helpers ────────────────────────────────────────────
  // Declared before the effects below so they can be referenced safely.
  const showToast = useCallback((data) => {
    setToast(data);
    setTimeout(() => setToast(null), 5000);
  }, []);

  const showError = useCallback((message) => {
    showToast({ title: "Something went wrong", message, type: "error" });
  }, [showToast]);

  // ── Real-time Firestore listener ────────────────────────────
  useEffect(() => {
    if (!memberId) return;

    const q = query(
      collection(db, COL),
      where("recipientId", "==", memberId),
      orderBy("timestamp", "desc"),
    );

    const unsub = onSnapshot(q, snap => {
      setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id })));
    }, err => {
      console.error("[useNotifications]", err);
    });

    return unsub;
  }, [memberId]);

  // ── Foreground push messages → show toast ───────────────────
  useEffect(() => {
    if (!memberId) return;

    const unsub = onForegroundMessage(payload => {
      const { title, body } = payload.notification || {};
      const { type } = payload.data || {};
      showToast({ title: title || "ProjectOS", message: body || "", type: type || "default" });
    });

    return unsub;
  }, [memberId]);

  // ── Auto-init push after user logs in ───────────────────────
  useEffect(() => {
    if (!memberId) return;
    // Only try if not already decided
    if (Notification?.permission === "granted") {
      setPushStatus("granted");
      initPushNotifications(memberId);
    }
  }, [memberId]);

  const unread = notifications.filter(n => !n.read).length;

  // ── Send a notification to one or more recipients ────────────
  const notify = async (recipientIds, data) => {
    const ids = Array.isArray(recipientIds) ? recipientIds : [recipientIds];
    if (!ids.length) return;

    try {
      const batch = writeBatch(db);
      ids.forEach(recipientId => {
        batch.set(doc(db, COL, uid()), {
          recipientId,
          read: false,
          timestamp: now(),
          ...data,
        });
      });
      await batch.commit();
    } catch (err) {
      // Notifications are best-effort — log so the failure isn't invisible,
      // but don't disrupt the action that triggered them.
      console.error("[useNotifications] notify failed:", err);
    }
  };

  const markRead = async (notifId) => {
    try {
      await updateDoc(doc(db, COL, notifId), { read: true });
    } catch (err) {
      console.error("[useNotifications] markRead failed:", err);
      showError("Couldn't mark the notification as read. Please try again.");
    }
  };

  const markAllRead = async () => {
    const items = notifications.filter(n => !n.read);
    if (!items.length) return;
    try {
      const batch = writeBatch(db);
      items.forEach(n => batch.update(doc(db, COL, n.id), { read: true }));
      await batch.commit();
    } catch (err) {
      console.error("[useNotifications] markAllRead failed:", err);
      showError("Couldn't mark notifications as read. Please try again.");
    }
  };

  // ── Manual push permission request (from a button) ──────────
  const requestPush = async () => {
    if (!memberId) return;
    setPushStatus("requesting");
    const result = await initPushNotifications(memberId);
    setPushStatus(result);
  };

  return {
    notifications,
    unread,
    notify,
    markRead,
    markAllRead,
    pushStatus,
    requestPush,
    toast,
    showToast,
    showError,
  };
};

export default useNotifications;
