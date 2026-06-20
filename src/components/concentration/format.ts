export function formatPercent(value: number, digits = 1) {
  if (!Number.isFinite(value)) {
    return "Not available";
  }

  return `${(value * 100).toFixed(digits)}%`;
}

export function formatDecimal(value: number, digits = 3) {
  if (!Number.isFinite(value)) {
    return "Not available";
  }

  return value.toFixed(digits);
}

export function formatCount(value: number | null, digits = 1) {
  if (value === null) {
    return "Not available";
  }

  return value.toFixed(digits);
}
