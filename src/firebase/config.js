import { initializeApp } from "firebase/app";
import { getAuth }       from "firebase/auth";
import { getFirestore }  from "firebase/firestore";

// ─────────────────────────────────────────────────────────────────────────────
//  Get the FULL config from:
//  Firebase Console → Project Settings → Your apps → SDK setup & configuration
//
//  COMMON MISTAKES:
//   • authDomain must be  projectos-eeb77.firebaseapp.com  (NOT .web.app)
//   • appId must be the full string, e.g. "1:816415053465:web:abc123def456"
//   • messagingSenderId is just the number, e.g. "816415053465"
// ─────────────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyBRnKHdVWBuhBoxHK_eR4-B3CRaxZvyeyI",
  authDomain:        "projectos-eeb77.firebaseapp.com",
  projectId:         "projectos-eeb77",
  storageBucket:     "projectos-eeb77.appspot.com",
  messagingSenderId: "816415053465",
  appId:             "PASTE_YOUR_FULL_APP_ID_HERE",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
