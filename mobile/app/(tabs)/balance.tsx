import React, { useState } from "react";
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { Colors } from "@/constants/colors";
import { showAlert } from "@/utils/alert";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus } from "lucide-react-native";

interface WalletBalance {
  currency_code: string;
  balance: number;
}

export default function BalanceScreen() {
  const [depositAmount, setDepositAmount] = useState("");
  const queryClient = useQueryClient();

  const { data: balances, isLoading } = useQuery({
    queryKey: ["balance"],
    queryFn: async () => {
      const response = await apiClient.get("/api/balance/");
      return response.data.wallets as WalletBalance[];
    },
  });

  const depositMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post("/api/balance/deposit", {
        amount: parseFloat(depositAmount),
        currency: "PLN", // Default to PLN as per requirements
      });
      return response.data;
    },
    onSuccess: () => {
      showAlert("Success", "Deposit successful!");
      setDepositAmount("");
      queryClient.invalidateQueries({ queryKey: ["balance"] });
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || error.response?.data?.message || "Deposit failed. Please try again.";
      showAlert("Error", message);
    },
  });

  const totalBalancePLN = balances?.find(b => b.currency_code === "PLN")?.balance || 0;

  const renderWalletItem = ({ item }: { item: WalletBalance }) => (
    <View style={styles.walletCard}>
      <View style={styles.walletIconContainer}>
        <Text style={styles.walletCurrencyCode}>{item.currency_code.substring(0, 1)}</Text>
      </View>
      <View style={styles.walletInfo}>
        <Text style={styles.walletCurrencyName}>{item.currency_code}</Text>
        <Text style={styles.walletBalance}>{item.balance.toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>My Wallet</Text>
      </View>

      <View style={styles.mainCard}>
        <Text style={styles.totalLabel}>Total Balance (PLN)</Text>
        <Text style={styles.totalAmount}>{totalBalancePLN.toFixed(2)} zł</Text>
        
        <View style={styles.depositSection}>
          <Text style={styles.depositTitle}>Quick Deposit (PLN)</Text>
          <View style={styles.inputRow}>
            <View style={styles.inputContainer}>
              <Text style={styles.currencyPrefix}>PLN</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                keyboardType="numeric"
                value={depositAmount}
                onChangeText={setDepositAmount}
                placeholderTextColor={Colors.textSecondary}
              />
            </View>
            <TouchableOpacity 
              style={[styles.depositButton, (!depositAmount || depositMutation.isPending) && styles.disabledButton]}
              onPress={() => depositMutation.mutate()}
              disabled={!depositAmount || depositMutation.isPending}
            >
              {depositMutation.isPending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Plus color="#fff" size={24} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Your Assets</Text>
        {isLoading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={balances}
            renderItem={renderWalletItem}
            keyExtractor={(item) => item.currency_code}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
    paddingVertical: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.text,
  },
  mainCard: {
    margin: 20,
    backgroundColor: Colors.text, // Dark background for main card
    borderRadius: 24,
    padding: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  totalAmount: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 32,
  },
  depositSection: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 16,
    padding: 16,
  },
  depositTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: "row",
    gap: 12,
  },
  inputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  currencyPrefix: {
    color: Colors.textSecondary,
    fontWeight: "600",
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 18,
    paddingVertical: 12,
    fontWeight: "600",
  },
  depositButton: {
    backgroundColor: Colors.primary,
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.5,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 16,
  },
  listContent: {
    gap: 12,
    paddingBottom: 20,
  },
  walletCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  walletIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  walletCurrencyCode: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
  },
  walletInfo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletCurrencyName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  walletBalance: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
  },
});
