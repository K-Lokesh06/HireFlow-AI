import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error("VITE_API_BASE_URL must be set for production builds.");
}

export const api = axios.create({
  baseURL: configuredApiUrl || "http://127.0.0.1:8000",
});
