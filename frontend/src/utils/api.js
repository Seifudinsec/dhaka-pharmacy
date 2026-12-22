import axios from "axios";
import { shouldEndSession } from "./http";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT to every request
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("dhaka_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// An expired session sends the user back to the login page. A 401 from the
// login request itself is a wrong password and is shown on the form instead.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (shouldEndSession(error)) {
      sessionStorage.removeItem("dhaka_token");
      sessionStorage.removeItem("dhaka_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Wakes a sleeping API (free hosting) without blocking the page.
export const wakeServer = () =>
  api.get("/health", { timeout: 90000 }).catch(() => {});

export default api;
