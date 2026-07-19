import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { uid, now, td, fmt, fmtS, fmtT, dl, pct, spnt, fmtM } from "./index";

describe("uid", () => {
  it("returns a non-empty string of at most 7 chars", () => {
    const id = uid();
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
    expect(id.length).toBeLessThanOrEqual(7);
  });

  it("only contains base-36 characters", () => {
    for (let i = 0; i < 50; i++) {
      expect(uid()).toMatch(/^[0-9a-z]+$/);
    }
  });

  it("produces distinct values across many calls", () => {
    const ids = new Set(Array.from({ length: 500 }, () => uid()));
    // Allow a tiny collision margin but expect overwhelmingly unique output.
    expect(ids.size).toBeGreaterThan(490);
  });
});

describe("now / td", () => {
  it("now() returns a valid ISO-8601 timestamp", () => {
    const value = now();
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    expect(new Date(value).toISOString()).toBe(value);
  });

  it("td() returns the date portion (YYYY-MM-DD)", () => {
    const value = td();
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(value).toBe(now().split("T")[0]);
  });

  it("td() matches a mocked system clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-19T12:34:56.000Z"));
    expect(td()).toBe("2026-07-19");
    expect(now()).toBe("2026-07-19T12:34:56.000Z");
    vi.useRealTimers();
  });
});

describe("fmt / fmtS / fmtT", () => {
  const iso = "2026-04-30T15:05:00Z";

  it("fmt() formats month, day and year", () => {
    expect(fmt(iso)).toBe("Apr 30, 2026");
  });

  it("fmtS() formats month and day only", () => {
    expect(fmtS(iso)).toBe("Apr 30");
  });

  it("fmtT() includes time information", () => {
    const out = fmtT(iso);
    expect(out).toContain("Apr 30");
    expect(out).toMatch(/\d{1,2}:\d{2}/);
  });

  it.each([
    ["fmt", fmt],
    ["fmtS", fmtS],
    ["fmtT", fmtT],
  ])("%s returns em dash for falsy input", (_name, fn) => {
    expect(fn(undefined)).toBe("—");
    expect(fn(null)).toBe("—");
    expect(fn("")).toBe("—");
    expect(fn(0)).toBe("—");
  });
});

describe("dl (days left)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("returns null when no end date supplied", () => {
    expect(dl(null)).toBeNull();
    expect(dl(undefined)).toBeNull();
    expect(dl("")).toBeNull();
  });

  it("counts whole days until a future date", () => {
    expect(dl("2026-01-11T00:00:00Z")).toBe(10);
  });

  it("returns a negative number for past dates", () => {
    expect(dl("2025-12-27T00:00:00Z")).toBe(-5);
  });

  it("rounds partial days up", () => {
    expect(dl("2026-01-02T06:00:00Z")).toBe(2);
  });
});

describe("pct (percentage of completed tasks)", () => {
  it("returns 0 for empty or default input", () => {
    expect(pct()).toBe(0);
    expect(pct([])).toBe(0);
  });

  it("computes the rounded completion percentage", () => {
    expect(pct([{ done: true }, { done: false }])).toBe(50);
    expect(pct([{ done: true }, { done: true }, { done: true }])).toBe(100);
    expect(pct([{ done: false }, { done: false }])).toBe(0);
  });

  it("rounds to the nearest integer", () => {
    // 1 of 3 done = 33.33% -> 33
    expect(pct([{ done: true }, { done: false }, { done: false }])).toBe(33);
    // 2 of 3 done = 66.66% -> 67
    expect(pct([{ done: true }, { done: true }, { done: false }])).toBe(67);
  });
});

describe("spnt (sum of expense amounts)", () => {
  it("returns 0 for empty or default input", () => {
    expect(spnt()).toBe(0);
    expect(spnt([])).toBe(0);
  });

  it("sums numeric amounts", () => {
    expect(spnt([{ amount: 100 }, { amount: 250 }])).toBe(350);
  });

  it("coerces numeric strings and ignores non-numeric values", () => {
    expect(spnt([{ amount: "100" }, { amount: "abc" }, { amount: 50 }])).toBe(150);
  });

  it("treats missing amounts as zero", () => {
    expect(spnt([{}, { amount: 20 }])).toBe(20);
  });
});

describe("fmtM (money formatter)", () => {
  it("formats values under 1000 as plain dollars", () => {
    expect(fmtM(0)).toBe("$0");
    expect(fmtM(999)).toBe("$999");
  });

  it("formats values >= 1000 using a k suffix", () => {
    expect(fmtM(1000)).toBe("$1.0k");
    expect(fmtM(15000)).toBe("$15.0k");
    expect(fmtM(1500)).toBe("$1.5k");
  });
});
