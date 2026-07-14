import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";

export const apiClient = axios.create({
  baseURL: "http://0.0.0.0:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true
});

// dynamically attach token for every request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("access_token"); // check token exists
    if (token) {
      config.headers = config.headers ?? {};
      config.headers["Authorization"] = `Bearer ${token}`;
    } else {
      console.warn("No access token found!");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);