import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/client";
import { Colors } from "@/constants/colors";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowDownUp } from "lucide-react-native";
import { showAlert } from "@/utils/alert";

interface Rate {
  currency_code: string;
  bid_rate: number;
  ask_rate: number;
}

type TransactionType = "BUY" | "SELL";

export default function ExchangeScreen() {
  const [amount, setAmount] = useState("");
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [type, setType] = useState<TransactionType>("BUY");
  const queryClient = useQueryClient();

  const { data: rates } = useQuery({
    queryKey: ["rates"],
    queryFn: async () => {
      const response = await apiClient.get("/api/rates/current");
      return response.data.rates as Rate[];
    },
  });

  const exchangeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post("/api/transactions/exchange", {
        fromCurrency: type === "SELL" ? currencyCode : "PLN",
        toCurrency: type === "BUY" ? currencyCode : "PLN",
        amount: parseFloat(amount),
        type,
      });
      return response.data;
    },
    onSuccess: () => {
      showAlert("Success", "Transaction completed successfully!");
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["balance"] });
      queryClient.invalidateQueries({ queryKey: ["history"] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || error.response?.data?.message || "Exchange failed. Please try again.";
      showAlert("Error", message);
    },
  });

  const selectedRate = rates?.find((r) => r.currency_code === currencyCode);
  const rateValue = type === "BUY" ? selectedRate?.ask_rate : selectedRate?.bid_rate;
  const estimatedTotal = amount && rateValue ? (parseFloat(amount) * rateValue).toFixed(2) : "0.00";

  const handleSwap = () => {
    setType(type === "BUY" ? "SELL" : "BUY");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex1}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Exchange</Text>
            <Text style={styles.subtitle}>Buy and sell currencies instantly</Text>
          </View>

          <View style={styles.card}>
            {/* Type Selector */}
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeButton, type === "BUY" && styles.typeButtonActive]}
                onPress={() => setType("BUY")}
              >
                <Text style={[styles.typeText, type === "BUY" && styles.typeTextActive]}>Buy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, type === "SELL" && styles.typeButtonActive]}
                onPress={() => setType("SELL")}
              >
                <Text style={[styles.typeText, type === "SELL" && styles.typeTextActive]}>Sell</Text>
              </TouchableOpacity>
            </View>

            {/* Currency Selection (Simplified for now as just a list of buttons or simple picker) */}
            <Text style={styles.label}>Select Currency</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyList}>
              {rates?.map((rate) => (
                <TouchableOpacity
                  key={rate.currency_code}
                  style={[
                    styles.currencyChip,
                    currencyCode === rate.currency_code && styles.currencyChipActive,
                  ]}
                  onPress={() => setCurrencyCode(rate.currency_code)}
                >
                  <Text
                    style={[
                      styles.currencyChipText,
                      currencyCode === rate.currency_code && styles.currencyChipTextActive,
                    ]}
                  >
                    {rate.currency_code}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.inputGroup}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>
                  Amount ({currencyCode})
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="0.00"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  placeholderTextColor={Colors.textSecondary}
                />
              </View>

              <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.iconWrapper} onPress={handleSwap}>
                  <ArrowDownUp size={20} color={Colors.textSecondary} />
                </TouchableOpacity>
                <View style={styles.divider} />
              </View>

              <View style={styles.summaryContainer}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Rate</Text>
                  <Text style={styles.summaryValue}>
                    1 {currencyCode} = {rateValue?.toFixed(4) || "..."} PLN
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{type === "BUY" ? "Total Cost" : "You Receive"}</Text>
                  <Text style={styles.totalValue}>
                    {estimatedTotal} PLN
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.actionButton,
                (!amount || exchangeMutation.isPending) && styles.actionButtonDisabled,
                { backgroundColor: type === "BUY" ? Colors.primary : Colors.secondary },
              ]}
              onPress={() => exchangeMutation.mutate()}
              disabled={!amount || exchangeMutation.isPending}
            >
              {exchangeMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.actionButtonText}>
                  {type} {currencyCode}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex1: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeSelector: {
    flexDirection: "row",
    backgroundColor: Colors.inputBackground,
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  typeButtonActive: {
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeText: {
    fontWeight: "600",
    color: Colors.textSecondary,
    fontSize: 16,
  },
  typeTextActive: {
    color: Colors.text,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 12,
  },
  currencyList: {
    flexDirection: "row",
    marginBottom: 24,
    maxHeight: 50,
  },
  currencyChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    backgroundColor: Colors.surface,
  },
  currencyChipActive: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },
  currencyChipText: {
    fontWeight: "600",
    color: Colors.text,
  },
  currencyChipTextActive: {
    color: Colors.surface,
  },
  inputGroup: {
    gap: 16,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  input: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.text,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  iconWrapper: {
    padding: 8,
    backgroundColor: Colors.inputBackground,
    borderRadius: 20,
    marginHorizontal: 12,
  },
  summaryContainer: {
    backgroundColor: Colors.inputBackground,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
  },
  actionButton: {
    marginTop: 24,
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
