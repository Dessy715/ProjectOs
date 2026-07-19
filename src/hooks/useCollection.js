import { useState, useEffect } from "react";
import {
  collection, onSnapshot,
  doc, setDoc, updateDoc, deleteDoc, writeBatch,
  arrayUnion, arrayRemove,
} from "firebase/firestore";
import { db } from "../firebase/config";

/**
 * Real-time Firestore collection hook.
 *
 * @param {string} path  - e.g. "workspaces/main/projects"
 * @returns [items, ops, ready]
 *   items  – array of documents (each has its Firestore id merged in)
 *   ops    – { add, update, remove, seed }
 *   ready  – true once first snapshot arrives
 */
const useCollection = (path) => {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!path) return;

    const unsub = onSnapshot(
      collection(db, path),
      snapshot => {
        setItems(snapshot.docs.map(d => ({ ...d.data(), id: d.id })));
        setReady(true);
      },
      err => {
        console.error(`[useCollection] ${path}:`, err);
        setReady(true);
      },
    );

    return unsub;
  }, [path]);

  const ops = {
    /** Add or overwrite a document (id must be on the data object) */
    add: (data) =>
      setDoc(doc(db, path, data.id), data),

    /** Merge-update a document */
    update: (id, changes) =>
      updateDoc(doc(db, path, id), changes),

    /** Append a value to an array field (concurrency-safe) */
    pushItem: (id, field, value) =>
      updateDoc(doc(db, path, id), { [field]: arrayUnion(value) }),

    /** Remove a value from an array field (concurrency-safe) */
    pullItem: (id, field, value) =>
      updateDoc(doc(db, path, id), { [field]: arrayRemove(value) }),

    /** Delete a document */
    remove: (id) =>
      deleteDoc(doc(db, path, id)),

    /** Batch-write an array (used by the workspace seeder) */
    seed: async (dataArray) => {
      const batch = writeBatch(db);
      dataArray.forEach(item => {
        batch.set(doc(db, path, item.id), item);
      });
      return batch.commit();
    },
  };

  return [items, ops, ready];
};

export default useCollection;
