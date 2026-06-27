import * as XLSX from "xlsx";

import { SALARY_KEYWORDS } from "./categoryRules";
import { categorize } from "./categorize";
import type { AnalysisResult, BucketSummaryRow, SummaryRow, Transaction } from "./types";

type Cell = string | number | boolean | Date | null | undefined;
type Row = Cell[];

const REQUIRED_COLUMNS = ["Date", "Narration", "Withdrawal Amt.", "Deposit Amt."];

function cellToString(value: Cell): string {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function cellToNumber(value: Cell): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const normalized = String(value).replaceAll(",", "").trim();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function findHeaderRow(rows: Row[]): number {
  const headerRowIndex = rows.findIndex((row) => {
    const values = row.map(cellToString).join(" ").toUpperCase();
    return (
      values.includes("DATE") &&
      values.includes("NARRATION") &&
      values.includes("WITHDRAWAL AMT.") &&
      values.includes("DEPOSIT AMT.")
    );
  });

  if (headerRowIndex === -1) {
    throw new Error("Could not find the transaction header row.");
  }

  return headerRowIndex;
}

function isFullStarSeparator(row: Row): boolean {
  const values = row.map(cellToString).filter(Boolean);
  return values.length === 7 && values.every((value) => /^\*+$/.test(value));
}

function trimToTransactionBlock(rows: Row[]): Row[] {
  const separatorRows = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => isFullStarSeparator(row))
    .map(({ index }) => index);

  if (separatorRows.length < 2) {
    throw new Error("Could not find the transaction block separators.");
  }

  const [startRow, endRow] = separatorRows;
  if (endRow <= startRow) {
    throw new Error("Invalid transaction block separator order.");
  }

  return rows.slice(startRow + 1, endRow);
}

function buildColumnMap(headerRow: Row): Map<string, number> {
  const columnMap = new Map<string, number>();

  headerRow.forEach((cell, index) => {
    const name = cellToString(cell);
    if (name) {
      columnMap.set(name, index);
    }
  });

  const missingColumns = REQUIRED_COLUMNS.filter((column) => !columnMap.has(column));
  if (missingColumns.length > 0) {
    throw new Error(`Missing expected columns: ${missingColumns.join(", ")}`);
  }

  return columnMap;
}

function getCell(row: Row, columnMap: Map<string, number>, column: string): Cell {
  const index = columnMap.get(column);
  return index === undefined ? undefined : row[index];
}

function groupTransactions(transactions: Transaction[]): SummaryRow[] {
  const grouped = new Map<string, SummaryRow>();

  for (const transaction of transactions) {
    const amount = transaction.withdrawalAmount ?? 0;
    const key = `${transaction.level1}\u0000${transaction.level2}`;
    const current = grouped.get(key);

    if (current) {
      current.amount += amount;
    } else {
      grouped.set(key, {
        level1: transaction.level1,
        level2: transaction.level2,
        amount,
      });
    }
  }

  return [...grouped.values()].sort((a, b) => {
    const levelCompare = a.level1.localeCompare(b.level1);
    return levelCompare === 0 ? a.level2.localeCompare(b.level2) : levelCompare;
  });
}

function bucketTransactions(transactions: Transaction[], salaryAmount: number): BucketSummaryRow[] {
  const grouped = new Map<string, number>();

  for (const transaction of transactions) {
    grouped.set(
      transaction.level1,
      (grouped.get(transaction.level1) ?? 0) + (transaction.withdrawalAmount ?? 0),
    );
  }

  return [...grouped.entries()]
    .map(([level1, amount]) => ({
      level1,
      amount,
      percentage: salaryAmount > 0 ? Number(((amount * 100) / salaryAmount).toFixed(1)) : 0,
    }))
    .sort((a, b) => a.level1.localeCompare(b.level1));
}

export async function analyzeStatement(file: File): Promise<AnalysisResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: false });
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    throw new Error("The uploaded workbook does not contain any sheets.");
  }

  const worksheet = workbook.Sheets[sheetName];
  const allRows = XLSX.utils.sheet_to_json<Row>(worksheet, {
    header: 1,
    raw: false,
    defval: null,
    blankrows: true,
  });

  const headerRowIndex = findHeaderRow(allRows);
  const headerRow = allRows[headerRowIndex];
  const columnMap = buildColumnMap(headerRow);
  const statementRows = trimToTransactionBlock(allRows.slice(headerRowIndex + 1));

  const rawTransactions = statementRows.map((row) => ({
    date: cellToString(getCell(row, columnMap, "Date")),
    narration: cellToString(getCell(row, columnMap, "Narration")),
    withdrawalAmount: cellToNumber(getCell(row, columnMap, "Withdrawal Amt.")),
    depositAmount: cellToNumber(getCell(row, columnMap, "Deposit Amt.")),
  }));

  let salaryIndex = -1;
  for (let index = 0; index < rawTransactions.length; index += 1) {
    const narration = rawTransactions[index].narration.toUpperCase();
    if (SALARY_KEYWORDS.some((keyword) => narration.includes(keyword))) {
      salaryIndex = index;
    }
  }

  if (salaryIndex === -1) {
    throw new Error("Salary transaction not found. Update salary keywords if needed.");
  }

  const salaryAmount = rawTransactions[salaryIndex].depositAmount ?? 0;

  const transactions = rawTransactions
    .slice(salaryIndex + 1)
    .filter((transaction) => transaction.withdrawalAmount !== null)
    .map<Transaction>((transaction) => {
      const [level1, level2, level3] = categorize(transaction.narration);
      return {
        ...transaction,
        level1,
        level2,
        level3,
      };
    });

  const unknownTransactions = transactions.filter(
    (transaction) => transaction.level1 === "Unknown",
  );

  return {
    transactions,
    unknownTransactions,
    summary: groupTransactions(transactions),
    bucketSummary: bucketTransactions(transactions, salaryAmount),
    salaryAmount,
  };
}
