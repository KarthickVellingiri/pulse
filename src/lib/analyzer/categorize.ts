import { CATEGORY_RULES } from "./categoryRules";
import type { Category } from "./types";

export function categorize(description: unknown): Category {
  const desc = String(description ?? "").toUpperCase();

  for (const [keyword, category] of Object.entries(CATEGORY_RULES)) {
    if (desc.includes(keyword)) {
      return category;
    }
  }

  return ["Unknown", "Unknown", "Unknown"];
}
