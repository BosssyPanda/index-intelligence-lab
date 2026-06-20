// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResearchPage from "@/app/research/page";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

describe("research archive page", () => {
  it("renders the Phase 7 archive with editorial policy, workflow, filters, and source discipline", async () => {
    render(await ResearchPage({ searchParams: Promise.resolve({}) }));

    expect(
      screen.getByRole("heading", { name: "Research Archive" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Original research notes on index rules, passive flows, concentration risk, and market-structure mechanics/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/AI may draft/i)).toBeInTheDocument();
    expect(screen.getByText(/project owner approves research direction/i)).toBeInTheDocument();
    expect(screen.getByText(/not price predictions/i)).toBeInTheDocument();
    expect(
      screen.getByText(/trading, portfolio, or investment decisions/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Research workflow/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Source discipline/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^All$/i })).toHaveAttribute(
      "href",
      "/research",
    );
    expect(screen.getByRole("link", { name: /^All$/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("region", { name: "Research filters" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Draft$/i })).toHaveAttribute(
      "href",
      "/research?status=draft",
    );
  });

  it("renders research cards with status, related tools, limitations, and links", async () => {
    render(await ResearchPage({ searchParams: Promise.resolve({}) }));

    const card = screen
      .getByRole("heading", { name: "Is the S&P 500 Still Diversified?" })
      .closest("article");

    expect(card).not.toBeNull();
    expect(within(card as HTMLElement).getByText("Draft")).toBeInTheDocument();
    expect(
      within(card as HTMLElement).getByText(/Concentration Risk Dashboard/i),
    ).toBeInTheDocument();
    expect(within(card as HTMLElement).getByText(/proxy/i)).toBeInTheDocument();
    expect(
      within(card as HTMLElement).getByRole("link", {
        name: "Read research note: Is the S&P 500 Still Diversified?",
      }),
    ).toHaveAttribute("href", "/research/is-the-sp-500-still-diversified");
    expect(
      screen.getByRole("heading", { name: "Index Inclusion Effects Are Not Magic" }),
    ).toBeInTheDocument();
  });

  it("applies status and tag filters from search params", async () => {
    render(
      await ResearchPage({
        searchParams: Promise.resolve({
          status: "draft",
          tag: "Passive flows",
        }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Index Inclusion Effects Are Not Magic" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Draft$/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.getByRole("link", { name: "Passive flows" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.queryByRole("heading", { name: "Is the S&P 500 Still Diversified?" }),
    ).not.toBeInTheDocument();
  });

  it("does not render blocked finance language as standalone page copy", async () => {
    render(await ResearchPage({ searchParams: Promise.resolve({}) }));

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    expect(validateNoBannedFinanceLanguage(pageText).ok).toBe(true);
    expect(pageText).not.toMatch(/\bprice target\b|\bwill go up\b|\bexact passive demand\b/i);
  });
});
