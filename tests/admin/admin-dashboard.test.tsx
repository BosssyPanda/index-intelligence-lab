// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AdminLoginPage from "@/app/admin/login/page";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import {
  classifySnapshotFreshness,
  classifyWeightQuality,
  type AdminDashboardStatus,
} from "@/lib/admin-status";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

const dashboardStatus: AdminDashboardStatus = {
  databaseOk: true,
  seedDataOk: true,
  generatedAt: "2026-06-19T12:00:00.000Z",
  activeSnapshots: [
    {
      id: "snapshot-dashboard",
      indexCode: "SP500",
      indexName: "S&P 500",
      proxyInstrumentTicker: "VOO",
      proxyInstrumentName: "Example proxy",
      sourceName: "Example source",
      sourceType: "etf_holdings_proxy",
      sourceUrl: "https://example.test/holdings.csv",
      citationLabel: "EXAMPLE_SOURCE",
      sourceLimitationNote:
        "Source-level ETF proxy limitation note. Not official licensed index data.",
      snapshotDate: "2026-06-12",
      importDate: "2026-06-13",
      totalWeight: 1,
      computedTotalWeight: 1,
      storedVsComputedWeightDifference: 0,
      holdingCount: 3,
      holdingWeightErrors: [],
      holdingWeightWarnings: [],
      status: "active",
      isProxyData: true,
      isOfficialIndexData: false,
      limitationNote:
        "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.",
      freshness: classifySnapshotFreshness("2026-06-12", new Date("2026-06-19")),
      weightQuality: classifyWeightQuality(1),
      computedWeightQuality: classifyWeightQuality(1),
      isPrimaryDashboardSnapshot: true,
      v1Eligible: true,
    },
  ],
  warnings: [],
  readinessChecklist: [
    {
      label: "Admin protection",
      status: "ready",
      detail: "Admin routes require a signed local session.",
    },
  ],
};

describe("admin Phase 8 pages", () => {
  it("renders admin login with setup guidance and safe error copy", async () => {
    render(
      await AdminLoginPage({
        searchParams: Promise.resolve({ error: "invalid", next: "/admin/snapshots" }),
      }),
    );

    expect(screen.getByRole("heading", { name: "Admin login" })).toBeInTheDocument();
    expect(screen.getByLabelText("Admin password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByText(/Login failed/i)).toBeInTheDocument();
    expect(screen.getByText(/ADMIN_PASSWORD/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue("/admin/snapshots")).toHaveAttribute("name", "next");
  });

  it("renders the admin dashboard with readiness, snapshot status, warnings, quick links, and logout", () => {
    render(<AdminDashboard status={dashboardStatus} />);

    expect(
      screen.getByRole("heading", { name: "Admin Control Room" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/basic local V1 protection/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Logout" })).toHaveAttribute(
      "href",
      "/admin/logout",
    );
    expect(screen.getByRole("heading", { name: "V1 readiness" })).toBeInTheDocument();
    expect(screen.getByText("Admin protection")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Snapshot status overview" })).toBeInTheDocument();
    expect(screen.getByText("VOO")).toBeInTheDocument();
    expect(screen.getByText("fresh")).toBeInTheDocument();
    expect(screen.getByText("clean")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Data freshness policy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quick links" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "/admin/snapshots" })).toHaveAttribute(
      "href",
      "/admin/snapshots",
    );

    const snapshotSection = screen.getByRole("region", {
      name: "Snapshot status overview",
    });
    expect(within(snapshotSection).getAllByText(/not official licensed/i)).toHaveLength(
      2,
    );

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    expect(validateNoBannedFinanceLanguage(pageText).ok).toBe(true);
  });
});
