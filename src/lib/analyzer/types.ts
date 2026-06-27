export type Category = [level1: string, level2: string, level3: string];

export type Transaction = {
  date: string;
  narration: string;
  withdrawalAmount: number | null;
  depositAmount: number | null;
  level1: string;
  level2: string;
  level3: string;
};

export type SummaryRow = {
  level1: string;
  level2: string;
  amount: number;
};

export type BucketSummaryRow = {
  level1: string;
  amount: number;
  percentage: number;
};

export type AnalysisResult = {
  transactions: Transaction[];
  unknownTransactions: Transaction[];
  summary: SummaryRow[];
  bucketSummary: BucketSummaryRow[];
  salaryAmount: number;
};
