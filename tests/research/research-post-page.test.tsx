// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ResearchPostPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/research/[slug]/page";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

vi.mock("react-markdown", () => ({
  default: ({ children }: { children: string }) => (
    <div>
      {String(children)
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) =>
          line.startsWith("## ") ? (
            <h2 key={line}>{line.replace(/^##\s+/, "")}</h2>
          ) : (
            <p key={line}>{line}</p>
          ),
        )}
    </div>
  ),
}));

describe("research post page", () => {
  it("renders an individual post with sources, limitation, related tools, and disclaimer footer", async () => {
    const { container } = render(
      await ResearchPostPage({
        params: Promise.resolve({ slug: "is-the-sp-500-still-diversified" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Is the S&P 500 Still Diversified?" }),
    ).toBeInTheDocument();
    expect(screen.getByText("SP_US_INDICES_METHODOLOGY")).toBeInTheDocument();
    expect(screen.getByText("ETF_HOLDINGS_PROXY_SNAPSHOTS")).toBeInTheDocument();
    expect(screen.getByText("S&P Dow Jones Indices")).toBeInTheDocument();
    expect(screen.getAllByText("2026-06-19").length).toBeGreaterThan(0);
    expect(screen.getByText("official methodology")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Open source: S&P U.S. Indices Methodology",
      }),
    ).toHaveAttribute(
      "href",
      "https://www.spglobal.com/spdji/en/documents/methodologies/methodology-sp-us-indices.pdf",
    );
    expect(screen.getByRole("heading", { name: /Limitations/i })).toBeInTheDocument();
    expect(screen.getAllByText(/proxy snapshot/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /Concentration Risk Dashboard/i }),
    ).toHaveAttribute("href", "/concentration");
    expect(screen.getAllByText(/not investment advice/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/not a price prediction/i)).toBeInTheDocument();
    expect(
      screen.getByText(/does not consider any reader's financial situation/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/trading, portfolio, or investment decisions/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/does not replace professional financial, legal, tax, or investment advice/i),
    ).toBeInTheDocument();
    expect(
      container.querySelector('article footer[aria-label="Research note disclaimer"]'),
    ).not.toBeNull();
  });

  it("renders the required analysis, assumptions, and limitations sections", async () => {
    render(
      await ResearchPostPage({
        params: Promise.resolve({ slug: "index-inclusion-effects-are-not-magic" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Index Inclusion Effects Are Not Magic" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Analysis" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Assumptions" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Limitations" })).toBeInTheDocument();
    expect(screen.getAllByText(/passive_flow_dollars/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: /Passive Flow Shock Model/i }),
    ).toHaveAttribute("href", "/flows");
  });

  it("generates static params and metadata from Markdown content", async () => {
    await expect(generateStaticParams()).resolves.toEqual(
      expect.arrayContaining([
        { slug: "is-the-sp-500-still-diversified" },
        { slug: "index-inclusion-effects-are-not-magic" },
      ]),
    );

    await expect(
      generateMetadata({
        params: Promise.resolve({ slug: "is-the-sp-500-still-diversified" }),
      }),
    ).resolves.toEqual(
      expect.objectContaining({
        title: "Is the S&P 500 Still Diversified?",
      }),
    );
  });

  it("does not render blocked recommendation or deterministic-price language", async () => {
    render(
      await ResearchPostPage({
        params: Promise.resolve({ slug: "index-inclusion-effects-are-not-magic" }),
      }),
    );

    const pageText = document.body.textContent?.toLowerCase() ?? "";
    expect(validateNoBannedFinanceLanguage(pageText).ok).toBe(true);
    expect(pageText).not.toMatch(
      /\bprice target\b|\bwill go up\b|\bwill enter the index\b|\bofficial index holdings\b|\bexact passive demand\b/i,
    );
  });
});
