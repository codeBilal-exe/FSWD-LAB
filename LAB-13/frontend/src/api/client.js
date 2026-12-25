import axios from "axios";

export const API_BASE_URL = (
  window.__APP_CONFIG__?.API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3002/api"
).replace(/\/$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
});

export async function apiRequest(path, { method = "GET", token, body } = {}) {
  try {
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        throw new Error(
          `Cannot reach the API at ${API_BASE_URL}. Start the backend and check VITE_API_BASE_URL.`,
        );
      }

      const message = error.response.data?.message;
      throw new Error(
        Array.isArray(message)
          ? message.join(" ")
          : message || `Request failed (${error.response.status}).`,
      );
    }

    throw error;
  }
}
