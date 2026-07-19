import { useState, useEffect, useCallback, useMemo } from "react";
import {
  collection, onSnapshot,
  doc, setDoc, updateDoc, deleteDoc, writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";

/**
 * Real-time Firestore collection hook.
 *
 * @param {string} path       - e.g. "workspaces/main/projects"
 * @param {function} [onError] - called with (error, context) when a read or
 *                               write fails, so callers can surface it to the
 *                               user instead of the failure being swallowed.
 * @returns [items, ops, ready]
 *   items  – array of documents (each has its Firestore id merged in)
 *   ops    – { add, update, remove, seed } (each resolves to true on success,
 *            false on failure — failures are reported via onError, never thrown)
 *   ready  – true once first snapshot arrives
 */
const useCollection = (path, onError) => {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  const report = useCallback((err, context) => {
    console.error(`[useCollection] ${context} (${path}):`, err);
    onError?.(err, context);
  }, [path, onError]);

  useEffect(() => {
    if (!path) return;

    const unsub = onSnapshot(
      collection(db, path),
      snapshot => {
        setItems(snapshot.docs.map(d => ({ ...d.data(), id: d.id })));
        setReady(true);
      },
      err => {
        report(err, "snapshot listener failed");
        setReady(true);
      },
    );

    return unsub;
  }, [path, report]);

  const ops = useMemo(() => {
    // Run a write, reporting (not throwing) any failure so fire-and-forget
    // callers never produce an unhandled rejection and awaiting callers
    // always settle.
    const run = async (context, fn) => {
      try {
        await fn();
        return true;
      } catch (err) {
        report(err, context);
        return false;
      }
    };

    return {
      /** Add or overwrite a document (id must be on the data object) */
      add: (data) =>
        run("add failed", () => setDoc(doc(db, path, data.id), data)),

      /** Merge-update a document */
      update: (id, changes) =>
        run("update failed", () => updateDoc(doc(db, path, id), changes)),

      /** Delete a document */
      remove: (id) =>
        run("remove failed", () => deleteDoc(doc(db, path, id))),

      /** Batch-write an array (used by the workspace seeder) */
      seed: (dataArray) =>
        run("seed failed", () => {
          const batch = writeBatch(db);
          dataArray.forEach(item => {
            batch.set(doc(db, path, item.id), item);
          });
          return batch.commit();
        }),
    };
  }, [path, report]);

  return [items, ops, ready];
};

export default useCollection;
