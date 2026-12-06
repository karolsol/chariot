import axios, { AxiosError } from "axios";
import type { InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { useUserStore } from "../stores/userStore";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const userStore = useUserStore();
    const originalRequest = error.config as CustomAxiosRequestConfig;
    const isAuthAction = /\/auth\/(?:login|refresh|logout)(?:[?#]|$)/.test(
      originalRequest?.url ?? "",
    );
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !isAuthAction &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await axios.post("/api/auth/refresh", {}, { withCredentials: true });
        console.info("Access token expired or invalid, refreshing...");
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Refresh token expired or invalid, logging out...");
        await userStore.logout();
        return Promise.reject(
          new Error("Refresh token expired or invalid", {
            cause: refreshError,
          }),
        );
      }
    }

    return Promise.reject(error);
  },
);

export default api;
