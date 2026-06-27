import argparse
from typing import cast

import pandas as pd

# ----------------------------------
# CONFIGURATION
# ----------------------------------

SALARY_KEYWORDS = ["GOLDMAN SACHS"]

CATEGORY_RULES = {
    # EMI
    "ACH D-HDFC BANK LTD": ("Needs", "EMI", "HDFC Bank"),
    "ACH D- HDFC BANK LTD": ("Needs", "EMI", "HDFC Bank"),
    "ICIC0005412": ("Needs", "EMI", "ICICI Bank"),
    # Utilities
    "UPI-AIRTEL": ("Needs", "Utilities", "Mobile/Internet"),
    # Household
    "DMART": ("Needs", "Household", "Groceries"),
    "ZEPTO": ("Needs", "Household", "Groceries"),
    "TOP IN TOWN": ("Needs", "Household", "Groceries"),
    "BANGALORE HORTICULTURE": ("Needs", "Household", "Vegetables"),
    "BANGALORE HORTICULTU": ("Needs", "Household", "Vegetables"),
    "VEGETABLES": ("Needs", "Household", "Vegetables"),
    "APPU CHICKEN": ("Needs", "Household", "Meat"),
    "CHICKEN": ("Needs", "Household", "Meat"),
    "MUTTON": ("Needs", "Household", "Meat"),
    "MOUSIN  AHMED": ("Needs", "Household", "Meat"),
    "FRESH TO HOME": ("Needs", "Household", "Meat"),
    "IDLY BATTER": ("Needs", "Household", "Groceries"),
    "KITCHEN WORLD": ("Needs", "Household", "Kitchenware"),
    "Q033379131@YBL": ("Needs", "Household", "Ironing"),
    "GRINDER": ("Needs", "Household", "Appliances"),
    "SANSAR CENTRE": ("Needs", "Household", "Household Items"),
    "MANJUNATH  KRISHNAPP": ("Needs", "Household", "Groceries"),
    "MUNIRAJU BABU": ("Needs", "Household", "Groceries"),
    "SAILA PRAKASH": ("Needs", "Household", "Groceries"),
    "MANOJ KUMAR A P": ("Needs", "Household", "Groceries"),
    "FLIPKART": ("Needs", "Household", "Groceries"),  # your override
    "SWIGGY": ("Needs", "Household", "Groceries"),  # your override
    # Healthcare
    "MEDICAL": ("Needs", "Healthcare", "Medicine"),
    "MEDPLUSMART": ("Needs", "Healthcare", "Medicine"),
    "UMBRELLA": ("Needs", "Healthcare", "Doctor"),
    # Household Services
    "YASIN MALLICK": ("Needs", "Household Services", "Car Wash"),
    "YASIN  MALLICK": ("Needs", "Household Services", "Car Wash"),
    "KRENUKA": ("Needs", "EMI", "Bond"),
    "MAID": ("Needs", "Household Services", "Maid"),
    # Dining
    "HOTEL": ("Wants", "Dining", "Restaurant"),
    "BAKERY": ("Wants", "Dining", "Snacks"),
    "BEKARY": ("Wants", "Dining", "Snacks"),
    "RESTAURANT": ("Wants", "Dining", "Restaurant"),
    "SIVAPPA": ("Wants", "Dining", "Restaurant"),
    "UMERA JAFFAR": ("Wants", "Dining", "Restaurant"),
    "UMERA  JAFFAR": ("Wants", "Dining", "Restaurant"),
    "SUKANYA": ("Wants", "Dining", "Restaurant"),
    "UPI-AMUKTAMALYADA": ("Wants", "Dining", "Restaurant"),
    # Travel and transport
    "AUTO": ("Needs", "Transport", "Auto"),
    "IRCTC": ("Wants", "Travel", "Train"),
    # Donations
    "TTD": ("Wants", "Travel", "Religious Trip"),
    # Entertainment
    "VENKATESHMURTHY": ("Wants", "Entertainment", "Misc"),
    # Investments
    "SIP": ("Investments", "Equity", "Mutual Fund"),
    "NPS": ("Investments", "Retirement", "NPS"),
    # Transfers
    "XXXXXXX6206": ("Transfers", "Internal Transfer", "Own Account"),
    "XXXXXXX4798": ("Transfers", "Internal Transfer", "Own Account"),
    "TARANGINI": ("Transfers", "Internal Transfer", "Own Account"),
    "UPI-LITE": ("Wants", "Dining", "Snacks"),
    "CREDIT CARD": ("Transfers", "Credit Card Settlement", "CC Bill"),
    "IB BILLPAY DR-HDFCWI": ("Transfers", "Credit Card Settlement", "CC Bill"),
}

# ----------------------------------
# CATEGORY FUNCTION
# ----------------------------------


def categorize(description):
    desc = str(description).upper()

    for keyword, category in CATEGORY_RULES.items():
        if keyword in desc:
            return category

    return ("Unknown", "Unknown", "Unknown")


# ----------------------------------
# MAIN
# ----------------------------------


def find_header_row(file_path) -> int:
    preview_df = pd.read_excel(file_path, header=None, nrows=60)

    for idx, row in preview_df.iterrows():
        values = " ".join(str(value) for value in row.values if pd.notna(value)).upper()
        if (
            "NARRATION" in values
            and "WITHDRAWAL AMT." in values
            and "DEPOSIT AMT." in values
            and "DATE" in values
        ):
            return cast(int, idx)

    raise Exception("Could not find the transaction header row")


def is_full_star_separator(row) -> bool:
    values = [str(value).strip() for value in row.values if pd.notna(value)]
    return len(values) == 7 and all(value and set(value) == {"*"} for value in values)


def trim_to_transaction_block(df):
    separator_rows = [idx for idx, row in df.iterrows() if is_full_star_separator(row)]

    if len(separator_rows) < 2:
        raise Exception("Could not find the transaction block separators")

    start_row = separator_rows[0]
    end_row = separator_rows[1]

    if end_row <= start_row:
        raise Exception("Invalid transaction block separator order")

    return df.iloc[start_row + 1 : end_row].copy().reset_index(drop=True)


def main():
    parser = argparse.ArgumentParser(
        description="Analyze an HDFC account statement Excel file"
    )
    parser.add_argument(
        "statement_file",
        help="Path to the account statement Excel file",
    )
    args = parser.parse_args()

    file_path = args.statement_file

    # ----------------------------------
    # LOAD HDFC EXCEL
    # ----------------------------------

    header_row = int(find_header_row(file_path))
    df = pd.read_excel(file_path, header=header_row)

    # Rename columns according to actual HDFC format

    df.columns = [str(c).strip() for c in df.columns]
    df = trim_to_transaction_block(df)
    df["Withdrawal Amt."] = pd.to_numeric(df["Withdrawal Amt."], errors="coerce")
    df["Deposit Amt."] = pd.to_numeric(df["Deposit Amt."], errors="coerce")

    required_columns = ["Date", "Narration", "Withdrawal Amt.", "Deposit Amt."]
    missing_columns = [
        column for column in required_columns if column not in df.columns
    ]
    if missing_columns:
        raise Exception(f"Missing expected columns: {', '.join(missing_columns)}")

    # Example expected columns:
    # Date
    # Narration
    # Withdrawal Amt.
    # Deposit Amt.

    # ----------------------------------
    # FIND LATEST SALARY CREDIT
    # ----------------------------------

    salary_index: int | None = None

    for i, row in df.iterrows():
        narration = str(row["Narration"]).upper()

        if any(keyword in narration for keyword in SALARY_KEYWORDS):
            salary_index = cast(int, i)

    if salary_index is None:
        raise Exception("Salary transaction not found")

    cycle_df = df.iloc[salary_index + 1 :].copy()

    # ----------------------------------
    # ONLY DEBITS
    # ----------------------------------

    cycle_df = cycle_df[cycle_df["Withdrawal Amt."].notna()]

    # ----------------------------------
    # CATEGORIZE
    # ----------------------------------

    cycle_df["Level1"] = ""
    cycle_df["Level2"] = ""
    cycle_df["Level3"] = ""

    for idx, row in cycle_df.iterrows():
        l1, l2, l3 = categorize(row["Narration"])

        cycle_df.at[idx, "Level1"] = l1
        cycle_df.at[idx, "Level2"] = l2
        cycle_df.at[idx, "Level3"] = l3

    # ----------------------------------
    # SUMMARY
    # ----------------------------------

    summary = (
        cycle_df.groupby(["Level1", "Level2"])["Withdrawal Amt."].sum().reset_index()
    )

    print("\n===== FI SUMMARY =====\n")
    print(summary)

    # ----------------------------------
    # KPI
    # ----------------------------------

    salary_row = df.iloc[salary_index]
    salary_amount = salary_row["Deposit Amt."]

    bucket_summary = cycle_df.groupby("Level1")["Withdrawal Amt."].sum()

    print("\n===== FI DASHBOARD =====\n")

    for bucket, amount in bucket_summary.items():
        pct = round(amount * 100 / salary_amount, 1)

        print(f"{bucket:15} ₹{amount:,.0f} ({pct}%)")

    # ----------------------------------
    # UNKNOWN REPORT
    # ----------------------------------

    unknown = cycle_df[cycle_df["Level1"] == "Unknown"]
    output_columns = [
        "Date",
        "Narration",
        "Withdrawal Amt.",
        "Deposit Amt.",
        "Level1",
        "Level2",
        "Level3",
    ]

    unknown[output_columns].to_csv("unknown_transactions.csv", index=False)
    cycle_df[output_columns].to_csv("categorized_transactions.csv", index=False)
    summary.to_csv("fi_summary.csv", index=False)

    print("\nFiles generated:")
    print("categorized_transactions.csv")
    print("fi_summary.csv")
    print("unknown_transactions.csv")


if __name__ == "__main__":
    main()
