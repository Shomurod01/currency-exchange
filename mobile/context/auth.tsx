import createContextHook from "@nkzw/create-context-hook";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import storage from "@/utils/storage";
import { useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";

interface User {
  id: number;
  email: string;
  fullName: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const [AuthProvider, useAuth] = createContextHook<AuthState>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();

  // Load user from storage on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const token = await storage.getItemAsync("auth_token");
        const userData = await storage.getItemAsync("user_data");

        if (token && userData) {
          setUser(JSON.parse(userData));
        }
      } catch (e) {
        console.error("Failed to load session", e);
      } finally {
        setIsReady(true);
      }
    };
    loadSession();
  }, []);

  const login = async (token: string, userData: User) => {
    await storage.setItemAsync("auth_token", token);
    await storage.setItemAsync("user_data", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    await storage.deleteItemAsync("auth_token");
    await storage.deleteItemAsync("user_data");
    setUser(null);
    queryClient.clear();
  };

  // The server no longer accepts this session: go back to the login screen
  useEffect(() => {
    const id = apiClient.interceptors.response.use(undefined, async (error) => {
      if (error.response?.status === 401 && error.config?.headers?.Authorization) {
        await logout();
      }
      return Promise.reject(error);
    });
    return () => apiClient.interceptors.response.eject(id);
  });

  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!user && !inAuthGroup) {
      // Redirect to login if not authenticated and not in auth group
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      // Redirect to home if authenticated and in auth group
      router.replace("/(tabs)");
    }
  }, [user, segments, isReady, router]);

  return {
    user,
    isLoading: !isReady,
    isAuthenticated: !!user,
    login,
    logout,
  };
});
