import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "@/context/auth";
import { StatusBar, StyleSheet, View } from "react-native";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
    },
  },
});

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.page}>
          <View style={styles.app}>
            <AuthProvider>
              <RootLayoutNav />
            </AuthProvider>
          </View>
        </View>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

// The screens are sized for phones, so a wide browser window shows them as a centered column.
const styles = StyleSheet.create({
  page: { flex: 1, alignItems: "center", backgroundColor: "#E2E8F0" },
  app: { flex: 1, width: "100%", maxWidth: 480 },
});
