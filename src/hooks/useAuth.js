import { useState, useEffect, useRef } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { ROLES } from "../constants";

const WORKSPACE = "workspaces/main";

// Request Google Calendar + profile scopes
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope("https://www.googleapis.com/auth/calendar.events");
googleProvider.addScope("https://www.googleapis.com/auth/userinfo.email");
googleProvider.addScope("https://www.googleapis.com/auth/userinfo.profile");
googleProvider.setCustomParameters({ prompt: "consent" }); // always show consent so we get a fresh token

const friendlyError = code => ({
  "auth/user-not-found":        "No account found with that email.",
  "auth/wrong-password":        "Incorrect password.",
  "auth/invalid-credential":    "Incorrect email or password.",
  "auth/email-already-in-use":  "An account with that email already exists.",
  "auth/invalid-email":         "Please enter a valid email address.",
  "auth/weak-password":         "Password must be at least 6 characters.",
  "auth/too-many-requests":     "Too many attempts — please try again later.",
  "auth/network-request-failed":"Network error. Check your connection.",
  "auth/popup-closed-by-user":  "Sign-in window was closed. Please try again.",
  "auth/cancelled-popup-request":"Sign-in cancelled. Please try again.",
}[code] || "Something went wrong. Please try again.");

const useAuth = () => {
  const [session,      setSession]      = useState(null);
  const [authReady,    setAuthReady]    = useState(false);
  // Google OAuth access token — used for Calendar API calls
  // Stored in a ref so it survives re-renders without triggering them
  const googleTokenRef = useRef(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async firebaseUser => {
      try {
        if (firebaseUser) {
          const profileSnap = await getDoc(doc(db, "users", firebaseUser.uid));
          const memberId = profileSnap.exists()
            ? profileSnap.data().memberId
            : firebaseUser.uid;
          const hasCalendar = profileSnap.exists()
            ? !!profileSnap.data().googleConnected
            : false;
          setSession({ uid: firebaseUser.uid, memberId, hasCalendar });
        } else {
          setSession(null);
          googleTokenRef.current = null;
        }
      } catch (err) {
        // Fall back to a minimal session so the app doesn't hang on the
        // loading screen if the profile lookup fails (e.g. offline).
        console.error("[useAuth] Failed to load user profile:", err);
        if (firebaseUser) {
          setSession({ uid: firebaseUser.uid, memberId: firebaseUser.uid, hasCalendar: false });
        }
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // ── Email / password login ────────────────────────────────────
  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: friendlyError(err.code) };
    }
  };

  // ── Email / password signup ───────────────────────────────────
  const signup = async ({ name, email, password, jobTitle }) => {
    try {
      const { user: fbUser } = await createUserWithEmailAndPassword(
        auth, email.trim(), password,
      );
      await updateProfile(fbUser, { displayName: name });

      const avatar   = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
      const memberId = fbUser.uid;
      const member   = {
        id: memberId, name: name.trim(), email: email.trim(),
        jobTitle: jobTitle?.trim() || "", role: ROLES.MEMBER,
        avatar, createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, `${WORKSPACE}/members`, memberId), member);
      await setDoc(doc(db, "users", fbUser.uid), { memberId });

      return { ok: true, member };
    } catch (err) {
      return { ok: false, error: friendlyError(err.code) };
    }
  };

  // ── Google sign-in (creates account if first time) ────────────
  const loginWithGoogle = async () => {
    try {
      const result   = await signInWithPopup(auth, googleProvider);
      const fbUser   = result.user;
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const accessToken = credential?.accessToken || null;

      // Store token for Calendar API calls
      googleTokenRef.current = accessToken;

      // Check if this user already has a member doc
      const profileSnap = await getDoc(doc(db, "users", fbUser.uid));

      if (!profileSnap.exists()) {
        // First-time Google sign-in → create member profile
        const nameParts = (fbUser.displayName || "User").trim();
        const avatar    = nameParts.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
        const memberId  = fbUser.uid;
        const member    = {
          id:       memberId,
          name:     nameParts,
          email:    fbUser.email || "",
          jobTitle: "",
          role:     ROLES.MEMBER,
          avatar,
          createdAt: new Date().toISOString(),
          googleConnected: true,
        };

        await setDoc(doc(db, `${WORKSPACE}/members`, memberId), member);
        await setDoc(doc(db, "users", fbUser.uid), { memberId, googleConnected: true });
      } else {
        // Returning Google user — update token flag
        await setDoc(doc(db, "users", fbUser.uid),
          { googleConnected: true }, { merge: true });
      }

      return { ok: true };
    } catch (err) {
      return { ok: false, error: friendlyError(err.code) };
    }
  };

  /**
   * Re-authenticate with Google to get a fresh Calendar token.
   * Call this when a Calendar API call returns 401.
   */
  const refreshGoogleToken = async () => {
    try {
      const result  = await signInWithPopup(auth, googleProvider);
      const cred    = GoogleAuthProvider.credentialFromResult(result);
      googleTokenRef.current = cred?.accessToken || null;
      return googleTokenRef.current;
    } catch (err) {
      // Popup dismissal is expected; log anything else so it isn't hidden.
      if (err?.code !== "auth/popup-closed-by-user" && err?.code !== "auth/cancelled-popup-request") {
        console.error("[useAuth] refreshGoogleToken failed:", err);
      }
      return null;
    }
  };

  /** Returns the stored Google access token (may be null if not Google-signed-in) */
  const getGoogleToken = () => googleTokenRef.current;

  const logout = () => {
    googleTokenRef.current = null;
    return signOut(auth);
  };

  return {
    session, authReady,
    login, signup, loginWithGoogle,
    logout,
    getGoogleToken, refreshGoogleToken,
  };
};

export default useAuth;
