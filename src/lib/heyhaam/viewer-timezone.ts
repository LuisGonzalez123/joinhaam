/**
 * Viewer IANA timezone (Flutter `ViewerTimezone` parity).
 * Used as `timezone=` query and `X-Timezone` header on FYP / comments day APIs.
 */

export function viewerTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Local calendar day `YYYY-MM-DD` in the viewer zone (device clock). */
export function todayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function timezoneSearchParam(): { timezone: string } {
  return { timezone: viewerTimezone() };
}

export function timezoneHeaders(): Record<string, string> {
  return { "X-Timezone": viewerTimezone() };
}
