import React, { useState } from "react";
import { StyleSheet, Text, View, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { Colors } from "@/constants/colors";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowDownLeft, ArrowUpRight, Clock } from "lucide-react-native";
import { format } from "date-fns";

interface Transaction {
  id: number;
  transaction_type: "BUY" | "SELL" | "DEPOSIT" | "WITHDRAWAL";
  from_currency: string;
  to_currency?: string;
  from_amount: number;
  to_amount?: number;
  exchange_rate?: number;
  status: string;
  created_at: string;
}

export default function HistoryScreen() {
  const [limit] = useState(20);
  const [offset] = useState(0);

  const { data: transactions, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["history", limit, offset],
    queryFn: async () => {
      const response = await apiClient.get("/api/transactions/history", {
        params: { limit, offset },
      });
      return response.data.transactions as Transaction[];
    },
  });

  const getIcon = (type: Transaction["transaction_type"]) => {
    switch (type) {
      case "BUY":
      case "DEPOSIT":
        return <ArrowDownLeft size={24} color={Colors.primary} />;
      case "SELL":
      case "WITHDRAWAL":
        return <ArrowUpRight size={24} color={Colors.secondary} />;
      default:
        return <Clock size={24} color={Colors.textSecondary} />;
    }
  };

  const getAmountColor = (type: Transaction["transaction_type"]) => {
    switch (type) {
      case "BUY":
      case "DEPOSIT":
        return Colors.primary;
      case "SELL":
      case "WITHDRAWAL":
        return Colors.secondary;
      default:
        return Colors.text;
    }
  };

  const renderItem = ({ item }: { item: Transaction }) => {
    const isExchange = item.transaction_type === "BUY" || item.transaction_type === "SELL";

    return (
      <View style={styles.card}>
        <View style={styles.iconBox}>
          {getIcon(item.transaction_type)}
        </View>
        <View style={styles.details}>
          <View style={styles.row}>
            <Text style={styles.type}>{item.transaction_type}</Text>
            <Text style={[styles.amount, { color: getAmountColor(item.transaction_type) }]}>
              {item.transaction_type === "DEPOSIT" || item.transaction_type === "BUY" ? "+" : "-"}
              {item.from_amount.toFixed(2)} {item.from_currency}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.date}>
              {format(new Date(item.created_at), "MMM d, yyyy HH:mm")}
            </Text>
            {isExchange && item.to_amount && (
              <Text style={styles.secondaryAmount}>
                {item.transaction_type === "BUY" ? "-" : "+"}{item.to_amount.toFixed(2)} {item.to_currency}
              </Text>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>Recent transactions</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={transactions}
          renderItem={renderItem}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No transactions found</Text>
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
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
  },
  details: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  type: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
  },
  amount: {
    fontSize: 16,
    fontWeight: "bold",
  },
  date: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  secondaryAmount: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 200,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});
