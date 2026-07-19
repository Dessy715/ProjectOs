/**
 * Google Calendar REST API helpers.
 * Uses the OAuth2 access token obtained during Google sign-in.
 */

const CALENDAR_API = "https://www.googleapis.com/calendar/v3";

/**
 * Create a Google Calendar event with a Meet link.
 *
 * @param {string} accessToken  - Google OAuth2 access token
 * @param {object} params
 *   @param {string}   params.title
 *   @param {string}   params.description
 *   @param {string}   params.date          - "YYYY-MM-DD"
 *   @param {string}   params.startTime     - "HH:MM" (24h)
 *   @param {string}   params.endTime       - "HH:MM" (24h)
 *   @param {string[]} params.attendeeEmails
 *   @param {string}   params.timeZone      - e.g. "Africa/Accra"
 *
 * @returns {{ meetLink, eventId, htmlLink, ok: true } | { ok: false, error: string }}
 */
export const createCalendarEvent = async (accessToken, params) => {
  const {
    title,
    description = "",
    date,
    startTime,
    endTime,
    attendeeEmails = [],
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  } = params;

  if (!accessToken) {
    return { ok: false, error: "No Google account connected. Please sign in with Google to schedule meetings." };
  }

  const startDateTime = `${date}T${startTime}:00`;
  const endDateTime   = `${date}T${endTime}:00`;

  const body = {
    summary:     title,
    description,
    start:  { dateTime: startDateTime, timeZone },
    end:    { dateTime: endDateTime,   timeZone },
    attendees: attendeeEmails
      .filter(Boolean)
      .map(email => ({ email })),
    conferenceData: {
      createRequest: {
        requestId:             `projectos-${Date.now()}`,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    },
    reminders: {
      useDefault: false,
      overrides:  [
        { method: "email",  minutes: 60 },
        { method: "popup",  minutes: 10 },
      ],
    },
  };

  try {
    const res = await fetch(
      `${CALENDAR_API}/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all`,
      {
        method:  "POST",
        headers: {
          Authorization:  `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err?.error?.message || `Google Calendar error (${res.status})`;

      // Surface actionable errors
      if (res.status === 401) return { ok: false, error: "Google session expired. Please reconnect Google.", code: 401 };
      if (res.status === 403) return { ok: false, error: "Calendar permission denied. Please sign in with Google again.", code: 403 };
      return { ok: false, error: msg };
    }

    const data = await res.json();

    const meetLink = data.conferenceData?.entryPoints?.find(
      e => e.entryPointType === "video",
    )?.uri || data.hangoutLink || null;

    return {
      ok:       true,
      eventId:  data.id,
      htmlLink: data.htmlLink,
      meetLink,
    };
  } catch (err) {
    return { ok: false, error: `Network error: ${err.message}` };
  }
};

/**
 * Delete a Google Calendar event.
 */
export const deleteCalendarEvent = async (accessToken, eventId) => {
  if (!accessToken || !eventId) return { ok: false, error: "Missing Google token or event id." };
  try {
    const res = await fetch(
      `${CALENDAR_API}/calendars/primary/events/${eventId}?sendUpdates=all`,
      { method: "DELETE", headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (res.ok || res.status === 410) return { ok: true }; // 410 = already deleted
    const err = await res.json().catch(() => ({}));
    return { ok: false, error: err?.error?.message || `Google Calendar error (${res.status})`, code: res.status };
  } catch (err) {
    return { ok: false, error: `Network error: ${err.message}` };
  }
};
