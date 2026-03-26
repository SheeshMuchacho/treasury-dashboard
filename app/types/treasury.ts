export type BankTransaction = {
  id: string;
  date: string;
  account: string;
  currency: string;
  amount: number;
  counterparty?: string;
  type?: string;
  memo?: string;
  reconciled?: boolean;
};

export type LedgerEntry = {
  id: string;
  date: string;
  account: string;
  currency: string;
  amount: number;
  reference: string;
  reconciled?: boolean;
};

export type MatchPair = {
  bankId: string;
  ledgerId: string;
  matchedAt: string;
};
