// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PassiveFlowDashboard } from "@/components/flows/passive-flow-dashboard";
import FlowsPage from "@/app/flows/page";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

vi.mock("@/lib/passive-flow-data", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/passive-flow-data")>(
      "@/lib/passive-flow-data",
    );

  return {
    ...actual,
    getPassiveFlowPageData: vi.fn().mockResolvedValue({
      indexes: [
        {
          code: "SP500",
          name: "S&P 500",
          family: "S&P Dow Jones Indices",
        },
      ],
      snapshotContexts: [],
      defaultStatusLabel: "Manual scenario assumptions",
      warning: null,
    }),
  };
});

describe("passive flow dashboard page", () => {
  it("renders the flagship passive flow dashboard with required disclaimer", async () => {
    render(await FlowsPage());

    expect(
      screen.getByRole("heading", { name: "Passive Flow Shock Model" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/Scenario analysis only\. Not investment advice/i)
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/not predictions of actual fund trading/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Manual scenario assumptions").length).toBeGreaterThan(0);
  });

  it("renders editable assumptions, preset rows, result labels, provenance, and formulas", async () => {
    render(await FlowsPage());

    expect(screen.getByLabelText(/Scenario type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Scenario label or ticker/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tracking AUM/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Current index weight/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Hypothetical index weight/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Average daily share volume/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Average daily dollar volume/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Float shares/i)).toBeInTheDocument();

    for (const preset of ["0.25%", "0.50%", "1.00%", "3.00%", "5.00%"]) {
      expect(screen.getAllByText(preset).length).toBeGreaterThan(0);
    }

    expect(screen.getAllByText(/estimated passive demand/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/modeled shares/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/days of average share volume/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/days of average dollar volume/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/float absorption/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Charts need assumptions/i)).toBeInTheDocument();
    expect(screen.getByText(/Manual assumption mode is active/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Assumptions and provenance/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Formula notes/i }),
    ).toBeInTheDocument();
  });

  it("does not render banned recommendation terms as standalone words", async () => {
    render(await FlowsPage());

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    const validation = validateNoBannedFinanceLanguage(pageText);

    expect(validation.ok).toBe(true);
    for (const phraseParts of [
      ["price", "target"],
      ["forced", "price", "move"],
      ["will", "enter", "the", "index"],
    ]) {
      expect(pageText).not.toContain(phraseParts.join(" "));
    }
  });

  it("shows selected database proxy snapshot context with source, date, and limitation", () => {
    render(
      <PassiveFlowDashboard
        indexes={[
          {
            code: "SP500",
            name: "S&P 500",
            family: "S&P Dow Jones Indices",
          },
        ]}
        snapshotContexts={[
          {
            id: "snapshot-1",
            label: "SP500 - DEMO_PROXY",
            indexCode: "SP500",
            indexName: "S&P 500",
            proxyInstrumentTicker: "DEMO_PROXY",
            proxyInstrumentName: "Demo Proxy Snapshot",
            sourceName: "Demo Proxy Source",
            sourceType: "etf_holdings_proxy",
            sourceUrl: "https://example.test/proxy.csv",
            citationLabel: "DEMO_PROXY_SOURCE",
            snapshotDate: "2026-06-01",
            importDate: "2026-06-02",
            limitationNote:
              "Proxy snapshot context for educational market-structure analysis. Not official licensed index constituent data.",
            sourceLimitationNote:
              "ETF holdings proxy snapshot. This is not official licensed index constituent or weight data.",
            totalWeight: 1,
            computedTotalWeight: 1,
            holdingCount: 3,
            isProxyData: true,
            isOfficialIndexData: false,
            freshness: {
              status: "fresh",
              label: "9 days old",
              ageDays: 9,
            },
            weightQuality: {
              status: "clean",
              label: "100.00%",
              totalWeightPercent: 100,
            },
            computedWeightQuality: {
              status: "clean",
              label: "100.00%",
              totalWeightPercent: 100,
            },
            qualityWarnings: [],
          },
        ]}
        calculationTimestamp="2026-06-19T00:00:00.000Z"
        warning={null}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Index\/proxy context/i), {
      target: { value: "snapshot-1" },
    });

    expect(
      screen.getAllByText("Database proxy snapshot context").length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Manual user input").length).toBeGreaterThan(0);
    expect(screen.getByText("Demo Proxy Source - etf_holdings_proxy")).toBeInTheDocument();
    expect(
      screen.getByText(/Snapshot date: 2026-06-01\. Import date: 2026-06-02/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/fresh - 9 days old/i)).toBeInTheDocument();
    expect(screen.getByText(/100\.00% \(clean\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/passes the visible V1 freshness and metadata checks/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/https:\/\/example\.test\/proxy\.csv/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Proxy snapshot context for educational market-structure analysis. Not official licensed index constituent data.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/does not provide AUM, liquidity, price, or float-share assumptions/i),
    ).toBeInTheDocument();
  });

  it("updates manual-mode outputs from editable assumptions", () => {
    render(
      <PassiveFlowDashboard
        indexes={[]}
        snapshotContexts={[]}
        calculationTimestamp="2026-06-19T00:00:00.000Z"
        warning={null}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Tracking AUM/i), {
      target: { value: "100000000000" },
    });
    fireEvent.change(screen.getByLabelText(/Hypothetical index weight/i), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText(/^Price/i), {
      target: { value: "100" },
    });
    fireEvent.change(screen.getByLabelText(/Average daily share volume/i), {
      target: { value: "5000000" },
    });
    fireEvent.change(screen.getByLabelText(/Average daily dollar volume/i), {
      target: { value: "250000000" },
    });
    fireEvent.change(screen.getByLabelText(/Float shares/i), {
      target: { value: "200000000" },
    });
    fireEvent.change(screen.getByLabelText(/Optional notes/i), {
      target: { value: "Synthetic classroom assumption" },
    });

    expect(screen.getAllByText("$1.00B").length).toBeGreaterThan(0);
    expect(screen.getAllByText("10,000,000 shares").length).toBeGreaterThan(0);
    expect(screen.getAllByText("2.00 days").length).toBeGreaterThan(0);
    expect(screen.getAllByText("4.00 days").length).toBeGreaterThan(0);
    expect(screen.getAllByText("5.00%").length).toBeGreaterThan(0);
    expect(screen.getByText(/Modeled flow magnitude by weight scenario/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Scale starts at 0/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Synthetic classroom assumption").length,
    ).toBeGreaterThan(0);
  });
});
