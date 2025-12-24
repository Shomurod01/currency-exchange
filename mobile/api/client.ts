import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// For physical devices, use your computer's local network IP
// For Android Emulator: 10.0.2.2
// For iOS Simulator/Web: localhost
const getBaseUrl = () => {
  if (Platform.OS === "android") {
    // Android Emulator uses 10.0.2.2 to reach host machine
    return "http://10.0.2.2:3000";
  } else if (Platform.OS === "web") {
    // Web can use localhost
    return "http://localhost:3000";
  } else {
    // iOS - for physical devices, use your computer's local network IP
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
    const token = await SecureStore.getItemAsync("auth_token");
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
