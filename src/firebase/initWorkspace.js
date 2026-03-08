import { doc, getDoc, setDoc, writeBatch } from "firebase/firestore";
import { db } from "./config";
import { SEED } from "../data/seed";

const WORKSPACE = "workspaces/main";

/**
 * Seeds Firestore with demo data the very first time the app loads.
 * Uses a sentinel doc `workspaces/main` to detect first-run.
 * Safe to call on every mount — no-ops after first run.
 */
export const initWorkspace = async () => {
  try {
    const sentinel = await getDoc(doc(db, "workspaces", "main"));
    if (sentinel.exists()) return; // already seeded

    const batch = writeBatch(db);

    // Mark workspace as initialised
    batch.set(doc(db, "workspaces", "main"), {
      createdAt: new Date().toISOString(),
      seeded: true,
    });

    // Seed members
    SEED.members.forEach(m => {
      batch.set(doc(db, `${WORKSPACE}/members`, m.id), m);
    });

    // Seed projects
    SEED.projects.forEach(p => {
      batch.set(doc(db, `${WORKSPACE}/projects`, p.id), p);
    });

    // Seed activities
    SEED.activities.forEach(a => {
      batch.set(doc(db, `${WORKSPACE}/activities`, a.id), a);
    });

    await batch.commit();
    console.log("[ProjectOS] Workspace seeded ✓");
  } catch (err) {
    console.error("[ProjectOS] Workspace seed failed:", err);
  }
};
