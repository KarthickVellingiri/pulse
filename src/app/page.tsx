"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  IndianRupee,
  ShieldCheck,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { analyzeStatement } from "@/lib/analyzer/analyzeStatement";
import type {
  AnalysisResult,
  SummaryRow,
  Transaction,
} from "@/lib/analyzer/types";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatAmount, formatCurrency } from "@/lib/formatters";

const TRANSACTION_COLUMNS = [
  "Date",
  "Narration",
  "Withdrawal Amt.",
  "Deposit Amt.",
  "Level1",
  "Level2",
  "Level3",
];

const CATEGORY_COLORS: Record<string, string> = {
  Needs: "#2563eb",
  Wants: "#f97316",
  Transfers: "#64748b",
  Investments: "#16a34a",
  Unknown: "#dc2626",
};

function transactionToCsvRow(transaction: Transaction) {
  return {
    Date: transaction.date,
    Narration: transaction.narration,
    "Withdrawal Amt.": transaction.withdrawalAmount,
    "Deposit Amt.": transaction.depositAmount,
    Level1: transaction.level1,
    Level2: transaction.level2,
    Level3: transaction.level3,
  };
}

function summaryToCsvRow(row: SummaryRow) {
  return {
    Level1: row.level1,
    Level2: row.level2,
    "Withdrawal Amt.": row.amount,
  };
}

function MetricCard({
  label,
  value,
  helper,
  tone = "neutral",
}: {
  label: string;
  value: string;
  helper?: string;
  tone?: "neutral" | "good" | "warn" | "danger";
}) {
  const toneClass = {
    neutral: "border-slate-200 bg-white",
    good: "border-emerald-200 bg-emerald-50/60",
    warn: "border-amber-200 bg-amber-50/60",
    danger: "border-red-200 bg-red-50/60",
  }[tone];

  return (
    <div className={`rounded-3xl border p-5 shadow-sm ${toneClass}`}>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      {helper ? <p className="mt-2 text-xs text-slate-500">{helper}</p> : null}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-4xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
        <FileSpreadsheet className="h-8 w-8 text-slate-500" />
      </div>
      <h2 className="mt-6 text-2xl font-semibold tracking-tight text-slate-950">
        Import an HDFC statement
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
        Upload a .xls or .xlsx account statement. The file is parsed locally in
        your browser, categorized with your rules, and converted into dashboards
        and downloadable CSV reports.
      </p>
    </div>
  );
}

function TransactionsTable({
  title,
  transactions,
  emptyMessage,
}: {
  title: string;
  transactions: Transaction[];
  emptyMessage: string;
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="text-sm text-slate-500">{transactions.length} rows</p>
        </div>
      </div>
      {transactions.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
          {emptyMessage}
        </p>
      ) : (
        <div className="max-h-105 overflow-auto rounded-2xl border border-slate-100">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="min-w-105 px-4 py-3 font-semibold">Narration</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Withdrawal
                </th>
                <th className="px-4 py-3 font-semibold">Level1</th>
                <th className="px-4 py-3 font-semibold">Level2</th>
                <th className="px-4 py-3 font-semibold">Level3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {transactions.map((transaction, index) => (
                <tr
                  key={`${transaction.date}-${transaction.narration}-${index}`}
                >
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {transaction.date}
                  </td>
                  <td className="px-4 py-3 text-slate-800">
                    {transaction.narration}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-950">
                    {formatAmount(transaction.withdrawalAmount ?? 0)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {transaction.level1}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {transaction.level2}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {transaction.level3}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const totals = useMemo(() => {
    const bucket = new Map(
      analysis?.bucketSummary.map((row) => [row.level1, row.amount]),
    );
    return {
      needs: bucket.get("Needs") ?? 0,
      wants: bucket.get("Wants") ?? 0,
      transfers: bucket.get("Transfers") ?? 0,
      investments: bucket.get("Investments") ?? 0,
      unknown: bucket.get("Unknown") ?? 0,
    };
  }, [analysis]);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setError("");
    setIsAnalyzing(true);
    setFileName(file.name);

    try {
      const result = await analyzeStatement(file);
      setAnalysis(result);
    } catch (caughtError) {
      setAnalysis(null);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not analyze this file.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  function downloadTransactions() {
    if (!analysis) return;
    downloadCsv(
      "categorized_transactions.csv",
      toCsv(
        analysis.transactions.map(transactionToCsvRow),
        TRANSACTION_COLUMNS,
      ),
    );
  }

  function downloadUnknownTransactions() {
    if (!analysis) return;
    downloadCsv(
      "unknown_transactions.csv",
      toCsv(
        analysis.unknownTransactions.map(transactionToCsvRow),
        TRANSACTION_COLUMNS,
      ),
    );
  }

  function downloadSummary() {
    if (!analysis) return;
    downloadCsv(
      "fi_summary.csv",
      toCsv(analysis.summary.map(summaryToCsvRow), [
        "Level1",
        "Level2",
        "Withdrawal Amt.",
      ]),
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-6 rounded-4xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              Local browser analysis
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Pulse
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Upload your Excel statement to get a clean financial dashboard,
              categorized transactions, and an unknown-transaction review list.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-3 rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800">
            <Upload className="h-5 w-5" />
            {isAnalyzing ? "Analyzing..." : "Upload Excel"}
            <input
              className="sr-only"
              type="file"
              accept=".xls,.xlsx"
              disabled={isAnalyzing}
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
          </label>
        </header>

        {fileName ? (
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
            <FileSpreadsheet className="h-4 w-4" />
            <span className="font-medium text-slate-950">{fileName}</span>
          </div>
        ) : null}

        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Analysis failed</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        ) : null}

        {!analysis ? <EmptyState /> : null}

        {analysis ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <MetricCard
                label="Salary credit"
                value={formatCurrency(analysis.salaryAmount)}
                helper="Latest salary transaction"
                tone="good"
              />
              <MetricCard
                label="Needs"
                value={formatCurrency(totals.needs)}
                helper="Essential spend"
              />
              <MetricCard
                label="Wants"
                value={formatCurrency(totals.wants)}
                helper="Discretionary spend"
              />
              <MetricCard
                label="Transfers"
                value={formatCurrency(totals.transfers)}
                helper="Wallet, cards, own accounts"
              />
              <MetricCard
                label="Unknown"
                value={formatCurrency(totals.unknown)}
                helper={`${analysis.unknownTransactions.length} rows need review`}
                tone={
                  analysis.unknownTransactions.length > 0 ? "danger" : "good"
                }
              />
            </section>

            <section className="grid gap-6 xl:grid-cols-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                <h3 className="text-lg font-semibold text-slate-950">
                  Level 1 split
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Spend grouped by top-level category.
                </p>
                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analysis.bucketSummary}
                        dataKey="amount"
                        nameKey="level1"
                        innerRadius={70}
                        outerRadius={105}
                        paddingAngle={3}
                      >
                        {analysis.bucketSummary.map((row) => (
                          <Cell
                            key={row.level1}
                            fill={CATEGORY_COLORS[row.level1] ?? "#0f172a"}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-3">
                <h3 className="text-lg font-semibold text-slate-950">
                  Level 2 summary
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Subcategories sorted by amount.
                </p>
                <div className="mt-6 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[...analysis.summary]
                        .sort((a, b) => b.amount - a.amount)
                        .slice(0, 10)}
                      layout="vertical"
                      margin={{ left: 72, right: 24 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis
                        type="number"
                        tickFormatter={(value) => `${Number(value) / 1000}k`}
                      />
                      <YAxis
                        dataKey="level2"
                        type="category"
                        width={120}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                      <Bar
                        dataKey="amount"
                        radius={[0, 8, 8, 0]}
                        fill="#0f172a"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">
                    Downloads
                  </h3>
                  <p className="text-sm text-slate-500">
                    Export the same CSV reports as the Python script.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={downloadTransactions}
                  >
                    <Download className="h-4 w-4" /> Categorized
                  </button>
                  <button
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={downloadUnknownTransactions}
                  >
                    <Download className="h-4 w-4" /> Unknown
                  </button>
                  <button
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    onClick={downloadSummary}
                  >
                    <Download className="h-4 w-4" /> Summary
                  </button>
                </div>
              </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-950">
                  FI summary
                </h3>
                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100">
                  <table className="min-w-full divide-y divide-slate-100 text-sm">
                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Level1</th>
                        <th className="px-4 py-3 font-semibold">Level2</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analysis.summary.map((row) => (
                        <tr key={`${row.level1}-${row.level2}`}>
                          <td className="px-4 py-3 text-slate-600">
                            {row.level1}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-950">
                            {row.level2}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-950">
                            {formatCurrency(row.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-950">
                  <IndianRupee className="h-5 w-5" /> Dashboard percentages
                </h3>
                <div className="mt-4 space-y-3">
                  {analysis.bucketSummary.map((row) => (
                    <div key={row.level1}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {row.level1}
                        </span>
                        <span className="text-slate-500">
                          {formatCurrency(row.amount)} · {row.percentage}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-slate-100">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${Math.min(row.percentage, 100)}%`,
                            backgroundColor:
                              CATEGORY_COLORS[row.level1] ?? "#0f172a",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </section>

            <TransactionsTable
              title="Unknown transactions"
              transactions={analysis.unknownTransactions}
              emptyMessage="All transactions are categorized."
            />

            <TransactionsTable
              title="Categorized transactions"
              transactions={analysis.transactions}
              emptyMessage="No debit transactions found after the latest salary credit."
            />
          </>
        ) : null}
      </div>
    </main>
  );
}
