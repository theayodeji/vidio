/**
 * Typed environment variable access.
 * Add all VITE_ env vars here so they're centralised and type-safe.
 */
const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? "http://localhost:3000",
} as const;

export default env;
