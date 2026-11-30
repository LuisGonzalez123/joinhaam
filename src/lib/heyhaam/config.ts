/** Server-only HeyHaam API base (same host the mobile app uses). */
export const HEYHAAM_API_BASE =
  process.env.HEYHAAM_API_BASE?.replace(/\/$/, "") ??
  "https://heyhaam.com/api/v1";

export const HEYHAAM_CLIENT_VERSION =
  process.env.HEYHAAM_CLIENT_VERSION ?? "joinhaam-web/0.1.0";
