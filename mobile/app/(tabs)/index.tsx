import React from "react";
import { StyleSheet, Text, View, FlatList, RefreshControl, ActivityIndicator } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { Colors } from "@/constants/colors";
import { SafeAreaView } from "react-native-safe-area-context";

interface Rate {
  currency_code: string;
  bid_rate: number;
  ask_rate: number;
}

export default function DashboardScreen() {
  const { data: rates, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["rates"],
    queryFn: async () => {
      const response = await apiClient.get("/api/rates/current");
      return response.data.rates as Rate[];
    },
    staleTime: 1000 * 60 * 5, // Consider data fresh for 5 minutes
  });

  const renderItem = ({ item }: { item: Rate }) => (
    <View style={styles.card}>
      <View style={styles.currencyInfo}>
        <View style={styles.iconContainer}>
          <Text style={styles.currencyCode}>{item.currency_code}</Text>
        </View>
        <View>
          <Text style={styles.currencyName}>Polish Zloty</Text>
        </View>
      </View>
      <View style={styles.ratesContainer}>
        <View style={styles.rateBox}>
          <Text style={styles.rateLabel}>Buy</Text>
          <Text style={[styles.rateValue, { color: Colors.primary }]}>{item.ask_rate.toFixed(4)}</Text>
        </View>
        <View style={styles.rateBox}>
          <Text style={styles.rateLabel}>Sell</Text>
          <Text style={[styles.rateValue, { color: Colors.secondary }]}>{item.bid_rate.toFixed(4)}</Text>
        </View>
      </View>
    </View>
  );

  // Only show full-screen loader on initial load (no cached data yet)
  const showFullScreenLoader = isLoading && !rates;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Market Rates</Text>
        <Text style={styles.subtitle}>Live currency exchange rates</Text>
      </View>

      {showFullScreenLoader ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={rates}
          renderItem={renderItem}
          keyExtractor={(item) => item.currency_code}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No rates available</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    padding: 20,
    gap: 16,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  currencyInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
  },
  currencyName: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  ratesContainer: {
    flexDirection: "row",
    gap: 16,
  },
  rateBox: {
    alignItems: "flex-end",
  },
  rateLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  rateValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});
