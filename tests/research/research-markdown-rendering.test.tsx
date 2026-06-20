// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ResearchPostLayout } from "@/components/research/research-post-layout";
import type { ResearchPost } from "@/lib/research";

const postWithRawHtml: ResearchPost = {
  slug: "raw-html-safety",
  title: "Raw HTML Safety",
  subtitle: "Renderer safety test fixture.",
  date: "2026-06-19",
  status: "draft",
  tags: ["Test"],
  summary: "A test fixture for Markdown rendering safety.",
  readingTime: "1 min read",
  sources: [
    {
      title: "Project methodology page",
      sourceType: "internal_project_reference",
      publisher: "Index Intelligence Lab",
      documentDate: "2026-06-19",
      importDate: "2026-06-19",
      citationLabel: "PROJECT_METHODOLOGY_PAGE",
      url: "/methodology",
      usedFor: "Testing safe Markdown rendering.",
    },
  ],
  relatedTools: [{ label: "Methodology", href: "/methodology" }],
  limitationNote: "Test fixture only.",
  body: [
    "## Analysis",
    "<script>window.__phase7MarkdownExecuted = true</script>",
    "<strong>Raw HTML should not become markup.</strong>",
    "## Assumptions",
    "The renderer is used without raw HTML plugins.",
    "## Limitations",
    "This is a test fixture.",
  ].join("\n\n"),
};

describe("research Markdown rendering", () => {
  it("does not render or execute raw HTML from Markdown body content", () => {
    const { container } = render(<ResearchPostLayout post={postWithRawHtml} />);

    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("strong")).toBeNull();
    expect(
      (window as typeof window & { __phase7MarkdownExecuted?: boolean })
        .__phase7MarkdownExecuted,
    ).toBeUndefined();
    expect(
      screen.getByText("<strong>Raw HTML should not become markup.</strong>"),
    ).toBeInTheDocument();
  });
});
