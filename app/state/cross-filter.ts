import { create } from "zustand";

export type DateRange = { from: string; to: string } | null;

type CrossFilterState = {
  dateRange: DateRange;
  currency: string;

  selectedTransactionId: string | null;
  selectedLedgerId: string | null;

  setDateRange: (r: DateRange) => void;
  clearDateRange: () => void;

  setCurrency: (c: string) => void;

  selectTransaction: (id: string | null) => void;
  selectLedger: (id: string | null) => void;

  clearSelection: () => void;
};

export const useCrossFilter = create<CrossFilterState>((set) => ({
  dateRange: null,
  currency: "USD",

  selectedTransactionId: null,
  selectedLedgerId: null,

  setDateRange: (r) => set({ dateRange: r }),
  clearDateRange: () => set({ dateRange: null }),

  setCurrency: (c) => set({ currency: c }),

  selectTransaction: (id) => set({ selectedTransactionId: id }),
  selectLedger: (id) => set({ selectedLedgerId: id }),

  clearSelection: () => set({ selectedTransactionId: null, selectedLedgerId: null }),
}));
