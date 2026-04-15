import axios from "axios";
import env from "@/config/env";

/**
 * Shared axios instance.
 * better-auth uses session cookies, so we set withCredentials: true.
 * No manual token injection is needed here.
 */
const api = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
});

// ── Response interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
