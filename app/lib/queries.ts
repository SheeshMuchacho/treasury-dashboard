import { useQuery } from "@tanstack/react-query"
import { fetchMock } from "~/lib/mock-api"
import type { BankTransaction } from "~/types/treasury";

export function useBankTransactions() {
  return useQuery({
    queryKey: ["bank-transactions"],
    queryFn: () => fetchMock<BankTransaction[]>("/mocks/bank-transactions.json"),
  });
}

export function useLedgerEntries() {
  return useQuery({
    queryKey: ["ledger-entries"],
    queryFn: () => fetchMock("/mocks/ledger-entries.json"),
  });
}

export function useMarketIndicators() {
  return useQuery({
    queryKey: ["market-indicators"],
    queryFn: () => fetchMock<any>("/mocks/market-indicators.json"),
  })
}

export function useCashflowTimeseries() {
  return useQuery({
    queryKey: ["cashflow-timeseries"],
    queryFn: () =>
      fetchMock<{ date: string; value: number }[]>(
        "/mocks/cashflow-timeseries.json"
      ),
  });
}
