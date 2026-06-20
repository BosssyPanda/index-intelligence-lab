import {
  BANNED_FINANCE_LANGUAGE_EXAMPLES,
  REQUIRED_DATA_PROVENANCE_FIELDS,
  type RequiredDataProvenanceField,
} from "@/lib/data-policy";

export type ValidationResult = {
  ok: boolean;
  errors: string[];
};

export type ProvenanceInput = Partial<
  Record<RequiredDataProvenanceField, string | Date | null | undefined>
>;

export function normalizeTicker(ticker: string): string {
  return ticker.trim().toUpperCase();
}

export function validateSnapshotWeightTotal(totalWeight: number): ValidationResult {
  if (!Number.isFinite(totalWeight)) {
    return {
      ok: false,
      errors: ["Snapshot weight total must be a finite number."],
    };
  }

  if (totalWeight < 95 || totalWeight > 105) {
    return {
      ok: false,
      errors: ["Snapshot weight total must be between 95 and 105 percent."],
    };
  }

  return { ok: true, errors: [] };
}

export function validateRequiredProvenance(
  input: ProvenanceInput,
): ValidationResult {
  const missingFields = REQUIRED_DATA_PROVENANCE_FIELDS.filter((field) => {
    const value = input[field];

    if (value instanceof Date) {
      return Number.isNaN(value.getTime());
    }

    return typeof value !== "string" || value.trim().length === 0;
  });

  return {
    ok: missingFields.length === 0,
    errors: missingFields.map((field) => `Missing required provenance field: ${field}`),
  };
}

export function validateNoBannedFinanceLanguage(text: string): ValidationResult {
  const normalizedText = text.toLowerCase();
  const blockedTerms = BANNED_FINANCE_LANGUAGE_EXAMPLES.filter((term) => {
    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escapedTerm}\\b`, "i").test(normalizedText);
  });

  return {
    ok: blockedTerms.length === 0,
    errors: blockedTerms.map(
      (term) => `Banned finance or price-prediction language found: ${term}`,
    ),
  };
}
