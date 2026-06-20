export type SnapshotFreshnessStatus = "fresh" | "aging" | "stale" | "missing";
export type WeightQualityStatus = "clean" | "warning" | "invalid" | "missing";

export type SnapshotFreshness = {
  status: SnapshotFreshnessStatus;
  label: string;
  ageDays: number | null;
};

export type WeightQuality = {
  status: WeightQualityStatus;
  label: string;
  totalWeightPercent: number | null;
};

function dayDifference(snapshotDate: string, now: Date) {
  const snapshotMs = new Date(`${snapshotDate}T00:00:00.000Z`).getTime();
  if (!Number.isFinite(snapshotMs)) {
    return null;
  }

  const nowMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  return Math.floor((nowMs - snapshotMs) / (24 * 60 * 60 * 1000));
}

export function classifySnapshotFreshness(
  snapshotDate: string | null | undefined,
  now = new Date(),
): SnapshotFreshness {
  if (!snapshotDate) {
    return {
      status: "missing",
      label: "missing snapshot date",
      ageDays: null,
    };
  }

  const ageDays = dayDifference(snapshotDate, now);

  if (ageDays === null) {
    return {
      status: "missing",
      label: "invalid snapshot date",
      ageDays: null,
    };
  }

  if (ageDays < 0) {
    return {
      status: "missing",
      label: "future snapshot date",
      ageDays,
    };
  }

  if (ageDays <= 10) {
    return {
      status: "fresh",
      label: `${ageDays} day${ageDays === 1 ? "" : "s"} old`,
      ageDays,
    };
  }

  if (ageDays <= 30) {
    return {
      status: "aging",
      label: `${ageDays} days old`,
      ageDays,
    };
  }

  return {
    status: "stale",
    label: `${ageDays} days old`,
    ageDays,
  };
}

export function classifyWeightQuality(totalWeight: number | null): WeightQuality {
  if (totalWeight === null || !Number.isFinite(totalWeight)) {
    return {
      status: "missing",
      label: "total weight missing",
      totalWeightPercent: null,
    };
  }

  const percent = totalWeight * 100;

  if (percent >= 99 && percent <= 101) {
    return {
      status: "clean",
      label: `${percent.toFixed(2)}%`,
      totalWeightPercent: percent,
    };
  }

  if (percent >= 95 && percent <= 105) {
    return {
      status: "warning",
      label: `${percent.toFixed(2)}%`,
      totalWeightPercent: percent,
    };
  }

  return {
    status: "invalid",
    label: `${percent.toFixed(2)}%`,
    totalWeightPercent: percent,
  };
}
