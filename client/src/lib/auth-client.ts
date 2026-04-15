import { createAuthClient } from "better-auth/react";
import env from "@/config/env";

/**
 * The better-auth client.
 * All auth actions (signIn, signUp, signOut, useSession, etc.) flow through here.
 * The client automatically handles CSRF, session cookies, and redirects.
 */
export const authClient = createAuthClient({
  baseURL: env.apiUrl, // → http://localhost:3000  (server mounts auth at /api/auth)
  basePath: "/api/auth",
});

export const { signIn, signUp, signOut, useSession } = authClient;
