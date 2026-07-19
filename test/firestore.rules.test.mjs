import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc,
} from "firebase/firestore";

const PROJECT_ID = "projectos-test";
const M = "workspaces/main/members";
const P = "workspaces/main/projects";

let pass = 0, fail = 0;
const results = [];
async function check(name, promise) {
  try { await promise; results.push(["PASS", name]); pass++; }
  catch (e) { results.push(["FAIL", name + " :: " + (e.message || e)]); fail++; }
}

const env = await initializeTestEnvironment({
  projectId: PROJECT_ID,
  firestore: { rules: readFileSync("firestore.rules", "utf8") },
});

// Helpers to get a Firestore handle for a given uid (or unauthenticated).
const authed = (uid) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

// ── Seed baseline state with rules DISABLED (simulates already-seeded ws) ──
async function seedBaseline() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    await setDoc(doc(d, "workspaces/main"), { seeded: true });
    await setDoc(doc(d, M, "admin1"), { id: "admin1", role: "Admin" });
    await setDoc(doc(d, M, "manager1"), { id: "manager1", role: "Manager" });
    await setDoc(doc(d, M, "member1"), { id: "member1", role: "Member" });
    await setDoc(doc(d, P, "proj1"), { id: "proj1", name: "P1" });
    await setDoc(doc(d, "users/member1"), { memberId: "member1" });
  });
}

// ─────────────────────────────────────────────────────────────
// 1. Bootstrap / seeding: sentinel missing → authed user may seed
// ─────────────────────────────────────────────────────────────
await env.clearFirestore();
await check("seeding: authed user can create workspace sentinel when absent",
  assertSucceeds(setDoc(doc(authed("newuser"), "workspaces/main"), { seeded: true })));

await env.clearFirestore();
await check("seeding: authed user can create Admin member during seed",
  assertSucceeds(setDoc(doc(authed("newuser"), M, "admin1"), { id: "admin1", role: "Admin" })));

await env.clearFirestore();
await check("seeding: authed user can create project during seed",
  assertSucceeds(setDoc(doc(authed("newuser"), P, "proj1"), { id: "proj1", name: "P1" })));

// ─────────────────────────────────────────────────────────────
// Now test the already-seeded steady state
// ─────────────────────────────────────────────────────────────
await env.clearFirestore();
await seedBaseline();

// 2. Auth requirement on reads
await check("read projects: unauthenticated DENIED",
  assertFails(getDoc(doc(anon(), P, "proj1"))));
await check("read projects: authenticated ALLOWED",
  assertSucceeds(getDoc(doc(authed("member1"), P, "proj1"))));

// 3. Project create/update role gating (post-seed → not isSeeding)
await check("project create: Member DENIED",
  assertFails(setDoc(doc(authed("member1"), P, "projX"), { id: "projX", name: "x" })));
await check("project create: Manager ALLOWED",
  assertSucceeds(setDoc(doc(authed("manager1"), P, "projM"), { id: "projM", name: "m" })));
await check("project create: Admin ALLOWED",
  assertSucceeds(setDoc(doc(authed("admin1"), P, "projA"), { id: "projA", name: "a" })));

// 4. Project delete gating
await check("project delete: Manager DENIED",
  assertFails(deleteDoc(doc(authed("manager1"), P, "proj1"))));
await check("project delete: Admin ALLOWED",
  assertSucceeds(deleteDoc(doc(authed("admin1"), P, "proj1"))));

// 5. Self role escalation
await check("member self-update: change own role to Admin DENIED",
  assertFails(updateDoc(doc(authed("member1"), M, "member1"), { role: "Admin" })));
await check("member self-update: change own non-role field ALLOWED",
  assertSucceeds(updateDoc(doc(authed("member1"), M, "member1"), { fcmToken: "abc" })));
await check("member update: edit someone else's doc as Member DENIED",
  assertFails(updateDoc(doc(authed("member1"), M, "manager1"), { role: "Member" })));
await check("member update: Admin can change roles ALLOWED",
  assertSucceeds(updateDoc(doc(authed("admin1"), M, "member1"), { role: "Manager" })));

// 6. Member creation
await check("member create: own doc with role Member ALLOWED",
  assertSucceeds(setDoc(doc(authed("brandnew"), M, "brandnew"), { id: "brandnew", role: "Member" })));
await check("member create: own doc with role Admin DENIED",
  assertFails(setDoc(doc(authed("sneaky"), M, "sneaky"), { id: "sneaky", role: "Admin" })));
await check("member create: create arbitrary other member as Member DENIED",
  assertFails(setDoc(doc(authed("member1"), M, "victim"), { id: "victim", role: "Member" })));

// 7. Member delete
await check("member delete: Member DENIED",
  assertFails(deleteDoc(doc(authed("member1"), M, "manager1"))));
await check("member delete: Admin ALLOWED",
  assertSucceeds(deleteDoc(doc(authed("admin1"), M, "manager1"))));

// 8. users/{uid} owner-only
await check("users doc: owner read ALLOWED",
  assertSucceeds(getDoc(doc(authed("member1"), "users/member1"))));
await check("users doc: other user read DENIED",
  assertFails(getDoc(doc(authed("admin1"), "users/member1"))));
await check("users doc: other user write DENIED",
  assertFails(setDoc(doc(authed("admin1"), "users/member1"), { memberId: "hax" })));

await env.cleanup();

console.log("\n──────── Firestore rules test results ────────");
for (const [s, n] of results) console.log(`${s === "PASS" ? "✓" : "✗"} [${s}] ${n}`);
console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
