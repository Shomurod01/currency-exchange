import axios from "axios";
import storage from "@/utils/storage";
import { Platform } from "react-native";

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  if (Platform.OS === "web") {
    // the built web app is served by the API itself
    return __DEV__ ? "http://localhost:3000" : "";
  }

  // the Android emulator reaches the computer at 10.0.2.2; for a real phone set EXPO_PUBLIC_API_URL
  return Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";
};

const BASE_URL = getBaseUrl();

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await storage.getItemAsync("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);
