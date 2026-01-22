import axios from "axios";
import storage from "@/utils/storage";
import { Platform } from "react-native";

const getBaseUrl = () => {
  if (Platform.OS === "android") {

    return "http://10.0.2.2:3000";

  } else if (Platform.OS === "web") {

    return "http://localhost:3000";

  } else {

    return "http://192.168.96.13:3000"; // if wifi changes, we should change it
  }
};

const BASE_URL = getBaseUrl();

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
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
