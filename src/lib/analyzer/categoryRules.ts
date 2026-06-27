import type { Category } from "./types";

export const SALARY_KEYWORDS = ["GOLDMAN SACHS"];

export const CATEGORY_RULES: Record<string, Category> = {
  // EMI
  "ACH D-HDFC BANK LTD": ["Needs", "EMI", "HDFC Bank"],
  "ACH D- HDFC BANK LTD": ["Needs", "EMI", "HDFC Bank"],
  ICIC0005412: ["Needs", "EMI", "ICICI Bank"],

  // Utilities
  AIRTEL: ["Needs", "Utilities", "Mobile/Internet"],

  // Household
  DMART: ["Needs", "Household", "Groceries"],
  ZEPTO: ["Needs", "Household", "Groceries"],
  "TOP IN TOWN": ["Needs", "Household", "Groceries"],
  "BANGALORE HORTICULTURE": ["Needs", "Household", "Vegetables"],
  "BANGALORE HORTICULTU": ["Needs", "Household", "Vegetables"],
  VEGETABLES: ["Needs", "Household", "Vegetables"],
  "APPU CHICKEN": ["Needs", "Household", "Meat"],
  CHICKEN: ["Needs", "Household", "Meat"],
  MUTTON: ["Needs", "Household", "Meat"],
  "MOUSIN  AHMED": ["Needs", "Household", "Meat"],
  "FRESH TO HOME": ["Needs", "Household", "Meat"],
  "IDLY BATTER": ["Needs", "Household", "Groceries"],
  "KITCHEN WORLD": ["Needs", "Household", "Kitchenware"],
  GRINDER: ["Needs", "Household", "Appliances"],
  "SANSAR CENTRE": ["Needs", "Household", "Household Items"],
  "MANJUNATH  KRISHNAPP": ["Needs", "Household", "Groceries"],
  "MUNIRAJU BABU": ["Needs", "Household", "Groceries"],
  "SAILA PRAKASH": ["Needs", "Household", "Groceries"],
  "MANOJ KUMAR A P": ["Needs", "Household", "Groceries"],
  FLIPKART: ["Needs", "Household", "Groceries"],
  SWIGGY: ["Needs", "Household", "Groceries"],

  // Healthcare
  MEDICAL: ["Needs", "Healthcare", "Medicine"],
  MEDPLUSMART: ["Needs", "Healthcare", "Medicine"],
  UMBRELLA: ["Needs", "Healthcare", "Doctor"],

  // Household Services
  "YASIN MALLICK": ["Needs", "Household Services", "Car Wash"],
  "YASIN  MALLICK": ["Needs", "Household Services", "Car Wash"],
  KRENUKA: ["Needs", "Household Services", "Maid"],
  MAID: ["Needs", "Household Services", "Maid"],

  // Dining
  HOTEL: ["Wants", "Dining", "Restaurant"],
  BAKERY: ["Wants", "Dining", "Snacks"],
  BEKARY: ["Wants", "Dining", "Snacks"],
  RESTAURANT: ["Wants", "Dining", "Restaurant"],
  SIVAPPA: ["Wants", "Dining", "Restaurant"],
  "UMERA JAFFAR": ["Wants", "Dining", "Restaurant"],
  "UMERA  JAFFAR": ["Wants", "Dining", "Restaurant"],
  SUKANYA: ["Wants", "Dining", "Restaurant"],

  // Travel and transport
  AUTO: ["Needs", "Transport", "Auto"],
  IRCTC: ["Wants", "Travel", "Train"],
  TTD: ["Wants", "Travel", "Religious Trip"],

  // Entertainment
  VENKATESHMURTHY: ["Wants", "Entertainment", "Misc"],

  // Investments
  SIP: ["Investments", "Equity", "Mutual Fund"],
  NPS: ["Investments", "Retirement", "NPS"],

  // Transfers
  TRANSFER: ["Transfers", "Internal Transfer", "Own Account"],
  XXXXXXX6206: ["Transfers", "Internal Transfer", "Own Account"],
  XXXXXXX4798: ["Transfers", "Internal Transfer", "Own Account"],
  TARANGINI: ["Transfers", "Internal Transfer", "Own Account"],
  "UPI-LITE": ["Transfers", "Wallet", "UPI Lite"],
  "ADD MONEY": ["Transfers", "Wallet", "Wallet Top-up"],
  "CREDIT CARD": ["Transfers", "Credit Card Settlement", "CC Bill"],
  "IB BILLPAY DR-HDFCWI": ["Transfers", "Credit Card Settlement", "CC Bill"],
};
