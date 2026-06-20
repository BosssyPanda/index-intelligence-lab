// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdminSnapshotsPage from "@/app/admin/(protected)/snapshots/page";
import { SnapshotImporter } from "@/components/admin/snapshot-importer";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";
import type { SnapshotHistoryItem } from "@/lib/holdings-import";

vi.mock("@/lib/admin-auth", () => ({
  requireAdminPage: vi.fn(),
}));

describe("admin snapshots page", () => {
  it("renders local proxy snapshot importer with required provenance guidance", async () => {
    render(await AdminSnapshotsPage());

    expect(
      screen.getByRole("heading", { name: "CSV holdings snapshot importer" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/protected by basic local V1 admin auth/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(/ETF holdings are proxy snapshots only/i),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/not official licensed index constituent data/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Index code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/CSV holdings text/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Upload CSV file/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Validate CSV/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Import snapshot/i }),
    ).toBeDisabled();
    expect(
      screen.getByRole("link", { name: /Open concentration dashboard/i }),
    ).toHaveAttribute("href", "/concentration");

    const provenancePanel = screen.getByRole("region", {
      name: /Required metadata/i,
    });
    expect(within(provenancePanel).getByText(/Source name/i)).toBeInTheDocument();
    expect(within(provenancePanel).getByText(/Source type/i)).toBeInTheDocument();
    expect(within(provenancePanel).getByText(/Snapshot date/i)).toBeInTheDocument();
    expect(within(provenancePanel).getByText(/Limitation note/i)).toBeInTheDocument();

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    expect(validateNoBannedFinanceLanguage(pageText).ok).toBe(true);
  });

  it("shows row count and total weight in snapshot history", () => {
    const historyRow: SnapshotHistoryItem = {
      id: "snapshot-ui-test",
      indexCode: "SP500",
      indexName: "S&P 500",
      proxyInstrumentTicker: "PH5_UI",
      proxyInstrumentName: "Phase 5 UI Proxy",
      sourceName: "Phase 5 UI Source",
      sourceType: "etf_holdings_proxy",
      sourceUrl: "https://example.test/ui.csv",
      citationLabel: "PHASE_5_UI_SOURCE",
      snapshotDate: "2026-06-10",
      importDate: "2026-06-11",
      status: "active",
      isProxyData: true,
      isOfficialIndexData: false,
      limitationNote:
        "Proxy holdings snapshot manually imported for educational market-structure analysis. Not official licensed index constituent data.",
      totalWeight: 1,
      holdingCount: 3,
    };

    render(
      <SnapshotImporter
        indexes={[{ code: "SP500", name: "S&P 500", family: "S&P" }]}
        initialHistory={[historyRow]}
        defaultLimitationNote={historyRow.limitationNote}
      />,
    );

    const proxyCell = screen.getByText("PH5_UI");
    const historyTableRow = proxyCell.closest("tr");

    expect(historyTableRow).not.toBeNull();
    expect(within(historyTableRow as HTMLTableRowElement).getByText("3")).toBeInTheDocument();
    expect(
      within(historyTableRow as HTMLTableRowElement).getByText("100.00%"),
    ).toBeInTheDocument();
  });
});
