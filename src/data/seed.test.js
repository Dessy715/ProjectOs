import { describe, it, expect } from "vitest";
import { SEED } from "./seed";
import { ROLES, STATUS, PRIORITY } from "../constants";

const { members, projects, activities } = SEED;

describe("SEED shape", () => {
  it("exposes members, projects and activities arrays", () => {
    expect(Array.isArray(members)).toBe(true);
    expect(Array.isArray(projects)).toBe(true);
    expect(Array.isArray(activities)).toBe(true);
    expect(members.length).toBeGreaterThan(0);
    expect(projects.length).toBeGreaterThan(0);
    expect(activities.length).toBeGreaterThan(0);
  });
});

const uniqueIds = (arr) => new Set(arr.map(x => x.id));

describe("members", () => {
  it("have unique ids", () => {
    expect(uniqueIds(members).size).toBe(members.length);
  });

  it("use only valid roles", () => {
    const validRoles = Object.values(ROLES);
    members.forEach(m => expect(validRoles).toContain(m.role));
  });

  it("carry the required profile fields", () => {
    members.forEach(m => {
      expect(m.id).toBeTruthy();
      expect(m.name).toBeTruthy();
      expect(m.avatar).toBeTruthy();
      expect(m.jobTitle).toBeTruthy();
    });
  });
});

describe("projects", () => {
  it("have unique ids", () => {
    expect(uniqueIds(projects).size).toBe(projects.length);
  });

  it("reference valid status and priority values", () => {
    projects.forEach(p => {
      expect(Object.keys(STATUS)).toContain(p.status);
      expect(Object.keys(PRIORITY)).toContain(p.priority);
    });
  });

  it("only assign existing member ids", () => {
    const memberIds = uniqueIds(members);
    projects.forEach(p => {
      p.assignees.forEach(id => expect(memberIds.has(id)).toBe(true));
    });
  });

  it("have chronological start/end dates and a non-negative budget", () => {
    projects.forEach(p => {
      expect(new Date(p.endDate).getTime()).toBeGreaterThan(new Date(p.startDate).getTime());
      expect(typeof p.budget).toBe("number");
      expect(p.budget).toBeGreaterThanOrEqual(0);
    });
  });

  it("use globally unique task ids across all projects", () => {
    const allTaskIds = projects.flatMap(p => p.tasks.map(t => t.id));
    expect(new Set(allTaskIds).size).toBe(allTaskIds.length);
  });

  it("give every task a boolean done flag and text", () => {
    projects.forEach(p =>
      p.tasks.forEach(t => {
        expect(typeof t.done).toBe("boolean");
        expect(t.text).toBeTruthy();
      }),
    );
  });

  it("use globally unique expense ids and numeric amounts", () => {
    const allExpenses = projects.flatMap(p => p.expenses);
    const ids = allExpenses.map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    allExpenses.forEach(e => {
      expect(typeof e.amount).toBe("number");
      expect(e.amount).toBeGreaterThanOrEqual(0);
    });
  });

  it("only reference existing members in comment authors", () => {
    const memberIds = uniqueIds(members);
    projects.forEach(p =>
      p.comments.forEach(c => expect(memberIds.has(c.authorId)).toBe(true)),
    );
  });
});

describe("activities", () => {
  it("have unique ids and reference existing projects", () => {
    expect(uniqueIds(activities).size).toBe(activities.length);
    const projectIds = uniqueIds(projects);
    activities.forEach(a => {
      expect(projectIds.has(a.projectId)).toBe(true);
      expect(a.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });
  });
});
