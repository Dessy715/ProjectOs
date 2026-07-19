import { describe, it, expect } from "vitest";
import { ROLES, CAN, can, STATUS, PRIORITY, TC, PC } from "./index";

describe("ROLES", () => {
  it("exposes the three canonical role labels", () => {
    expect(ROLES).toEqual({ ADMIN: "Admin", MANAGER: "Manager", MEMBER: "Member" });
  });
});

describe("can (role-based access control)", () => {
  it("grants project creation to Admin and Manager but not Member", () => {
    expect(can(ROLES.ADMIN, "createProject")).toBe(true);
    expect(can(ROLES.MANAGER, "createProject")).toBe(true);
    expect(can(ROLES.MEMBER, "createProject")).toBe(false);
  });

  it("restricts destructive/admin-only actions to Admin", () => {
    for (const action of ["deleteProject", "manageMembers", "changeRoles"]) {
      expect(can(ROLES.ADMIN, action)).toBe(true);
      expect(can(ROLES.MANAGER, action)).toBe(false);
      expect(can(ROLES.MEMBER, action)).toBe(false);
    }
  });

  it("allows every role to comment and mark tasks", () => {
    for (const action of ["addComment", "markTask"]) {
      expect(can(ROLES.ADMIN, action)).toBe(true);
      expect(can(ROLES.MANAGER, action)).toBe(true);
      expect(can(ROLES.MEMBER, action)).toBe(true);
    }
  });

  it("returns a falsy value for unknown actions or roles", () => {
    expect(can(ROLES.ADMIN, "nonExistentAction")).toBeFalsy();
    expect(can("Ghost", "createProject")).toBe(false);
  });

  it("stays consistent with the CAN permission table", () => {
    for (const [action, roles] of Object.entries(CAN)) {
      for (const role of Object.values(ROLES)) {
        expect(can(role, action)).toBe(roles.includes(role));
      }
    }
  });
});

describe("STATUS palette", () => {
  it("defines a colour set for every workflow status", () => {
    expect(Object.keys(STATUS)).toEqual([
      "Not Started",
      "In Progress",
      "On Hold",
      "Completed",
      "Overdue",
    ]);
  });

  it("provides color, bg and border for each status", () => {
    for (const entry of Object.values(STATUS)) {
      expect(entry).toEqual(
        expect.objectContaining({
          color: expect.stringMatching(/^#[0-9a-fA-F]+$/),
          bg: expect.stringMatching(/^#[0-9a-fA-F]+$/),
          border: expect.stringMatching(/^#[0-9a-fA-F]+$/),
        }),
      );
    }
  });
});

describe("PRIORITY palette", () => {
  it("covers all four priority levels with a colour and icon", () => {
    expect(Object.keys(PRIORITY)).toEqual(["Low", "Medium", "High", "Critical"]);
    for (const entry of Object.values(PRIORITY)) {
      expect(entry.color).toMatch(/^#[0-9a-fA-F]+$/);
      expect(typeof entry.icon).toBe("string");
      expect(entry.icon.length).toBeGreaterThan(0);
    }
  });
});

describe("colour arrays", () => {
  it("TC and PC contain only hex colour strings", () => {
    for (const arr of [TC, PC]) {
      expect(Array.isArray(arr)).toBe(true);
      expect(arr.length).toBeGreaterThan(0);
      arr.forEach(c => expect(c).toMatch(/^#[0-9a-fA-F]{6}$/));
    }
  });
});
