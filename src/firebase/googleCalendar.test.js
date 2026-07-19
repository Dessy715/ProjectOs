import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createCalendarEvent, deleteCalendarEvent } from "./googleCalendar";

const okResponse = (data) => ({
  ok: true,
  status: 200,
  json: async () => data,
});

const errResponse = (status, body = {}) => ({
  ok: false,
  status,
  json: async () => body,
});

const baseParams = {
  title: "Sprint Review",
  description: "Demo of the sprint",
  date: "2026-05-01",
  startTime: "10:00",
  endTime: "11:00",
  attendeeEmails: ["a@example.com", "b@example.com"],
  timeZone: "Africa/Accra",
};

describe("createCalendarEvent", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fails fast when no access token is provided", async () => {
    const res = await createCalendarEvent(null, baseParams);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/sign in with google/i);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("posts a well-formed event and returns the Meet link", async () => {
    globalThis.fetch.mockResolvedValue(
      okResponse({
        id: "evt-123",
        htmlLink: "https://calendar.google.com/event?eid=evt-123",
        conferenceData: {
          entryPoints: [
            { entryPointType: "more", uri: "https://meet.google.com/more" },
            { entryPointType: "video", uri: "https://meet.google.com/abc-defg-hij" },
          ],
        },
      }),
    );

    const res = await createCalendarEvent("token-abc", baseParams);

    expect(res).toEqual({
      ok: true,
      eventId: "evt-123",
      htmlLink: "https://calendar.google.com/event?eid=evt-123",
      meetLink: "https://meet.google.com/abc-defg-hij",
    });

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = globalThis.fetch.mock.calls[0];
    expect(url).toContain("/calendars/primary/events");
    expect(url).toContain("conferenceDataVersion=1");
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer token-abc");

    const sentBody = JSON.parse(options.body);
    expect(sentBody.summary).toBe("Sprint Review");
    expect(sentBody.start).toEqual({ dateTime: "2026-05-01T10:00:00", timeZone: "Africa/Accra" });
    expect(sentBody.end).toEqual({ dateTime: "2026-05-01T11:00:00", timeZone: "Africa/Accra" });
    expect(sentBody.attendees).toEqual([{ email: "a@example.com" }, { email: "b@example.com" }]);
  });

  it("filters out falsy attendee emails", async () => {
    globalThis.fetch.mockResolvedValue(okResponse({ id: "e", htmlLink: "h", hangoutLink: "hl" }));
    await createCalendarEvent("t", { ...baseParams, attendeeEmails: ["x@e.com", "", null, undefined] });
    const sentBody = JSON.parse(globalThis.fetch.mock.calls[0][1].body);
    expect(sentBody.attendees).toEqual([{ email: "x@e.com" }]);
  });

  it("falls back to hangoutLink when no video entry point exists", async () => {
    globalThis.fetch.mockResolvedValue(
      okResponse({ id: "e2", htmlLink: "h2", hangoutLink: "https://meet.google.com/fallback" }),
    );
    const res = await createCalendarEvent("t", baseParams);
    expect(res.meetLink).toBe("https://meet.google.com/fallback");
  });

  it("returns meetLink null when neither video entry point nor hangoutLink present", async () => {
    globalThis.fetch.mockResolvedValue(okResponse({ id: "e3", htmlLink: "h3" }));
    const res = await createCalendarEvent("t", baseParams);
    expect(res.ok).toBe(true);
    expect(res.meetLink).toBeNull();
  });

  it("maps a 401 to a reconnect message with code", async () => {
    globalThis.fetch.mockResolvedValue(errResponse(401));
    const res = await createCalendarEvent("t", baseParams);
    expect(res).toEqual({ ok: false, error: expect.stringMatching(/session expired/i), code: 401 });
  });

  it("maps a 403 to a permission message with code", async () => {
    globalThis.fetch.mockResolvedValue(errResponse(403));
    const res = await createCalendarEvent("t", baseParams);
    expect(res).toEqual({ ok: false, error: expect.stringMatching(/permission denied/i), code: 403 });
  });

  it("surfaces the API error message for other error statuses", async () => {
    globalThis.fetch.mockResolvedValue(errResponse(500, { error: { message: "Backend boom" } }));
    const res = await createCalendarEvent("t", baseParams);
    expect(res).toEqual({ ok: false, error: "Backend boom" });
  });

  it("uses a generic message when error body has no message", async () => {
    globalThis.fetch.mockResolvedValue(errResponse(500));
    const res = await createCalendarEvent("t", baseParams);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("500");
  });

  it("catches network errors and reports them", async () => {
    globalThis.fetch.mockRejectedValue(new Error("offline"));
    const res = await createCalendarEvent("t", baseParams);
    expect(res).toEqual({ ok: false, error: "Network error: offline" });
  });
});

describe("deleteCalendarEvent", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns { ok: false } without calling fetch when args are missing", async () => {
    expect(await deleteCalendarEvent(null, "evt")).toEqual({ ok: false });
    expect(await deleteCalendarEvent("token", null)).toEqual({ ok: false });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it("deletes an event and returns ok on success", async () => {
    globalThis.fetch.mockResolvedValue({ ok: true, status: 204 });
    const res = await deleteCalendarEvent("token", "evt-1");
    expect(res).toEqual({ ok: true });
    const [url, options] = globalThis.fetch.mock.calls[0];
    expect(url).toContain("/calendars/primary/events/evt-1");
    expect(options.method).toBe("DELETE");
    expect(options.headers.Authorization).toBe("Bearer token");
  });

  it("treats a 410 (already deleted) as success", async () => {
    globalThis.fetch.mockResolvedValue({ ok: false, status: 410 });
    expect(await deleteCalendarEvent("token", "evt-1")).toEqual({ ok: true });
  });

  it("reports failure for other error statuses", async () => {
    globalThis.fetch.mockResolvedValue({ ok: false, status: 500 });
    expect(await deleteCalendarEvent("token", "evt-1")).toEqual({ ok: false });
  });

  it("returns { ok: false } on a network error", async () => {
    globalThis.fetch.mockRejectedValue(new Error("boom"));
    expect(await deleteCalendarEvent("token", "evt-1")).toEqual({ ok: false });
  });
});
