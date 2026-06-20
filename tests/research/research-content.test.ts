import { describe, expect, it } from "vitest";
import {
  calculateReadingTime,
  filterResearchPosts,
  getAllResearchPosts,
  getResearchPostBySlug,
  getResearchTags,
  parseResearchPost,
} from "@/lib/research";
import { validateNoBannedFinanceLanguage } from "@/lib/db-validation";

describe("research content loader", () => {
  it("returns the Phase 7 research posts from local Markdown content", () => {
    const posts = getAllResearchPosts();
    const slugs = posts.map((post) => post.slug);

    expect(posts.length).toBeGreaterThanOrEqual(6);
    expect(slugs).toContain("is-the-sp-500-still-diversified");
    expect(slugs).toContain("index-inclusion-effects-are-not-magic");
    expect(slugs).toContain("why-price-weighting-makes-the-dow-structurally-weird");
    expect(slugs).toContain("nasdaq-100-vs-sp-500-same-mega-caps-different-rules");
    expect(slugs).toContain("russell-reconstitution-and-modeled-liquidity-pressure");
    expect(slugs).toContain("mega-cap-ipos-and-the-passive-flow-problem");
  });

  it("parses draft status, tags, sources, related tools, limitation notes, and reading time", () => {
    const post = getResearchPostBySlug("is-the-sp-500-still-diversified");

    expect(post).not.toBeNull();
    expect(post?.status).toBe("draft");
    expect(post?.tags).toEqual(
      expect.arrayContaining(["S&P 500", "Concentration risk"]),
    );
    expect(post?.readingTime).toMatch(/\d+ min read/);
    expect(post?.limitationNote).toMatch(/proxy snapshot/i);
    expect(post?.relatedTools).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ href: "/concentration" }),
      ]),
    );
    expect(post?.sources).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          citationLabel: "SP_US_INDICES_METHODOLOGY",
          sourceType: "official_methodology",
          publisher: "S&P Dow Jones Indices",
          documentDate: null,
          importDate: "2026-06-19",
          usedFor: expect.stringMatching(/methodology/i),
        }),
      ]),
    );
  });

  it("parses published status when a post is explicitly marked published", () => {
    const body = [
      "---",
      "slug: published-validation",
      "title: Published Validation",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: published",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Project methodology page",
      "    citationLabel: PROJECT_METHODOLOGY_PAGE",
      "    url: /methodology",
      "    importDate: 2026-06-19",
      "    usedFor: Testing status parsing.",
      "relatedTools:",
      "  - label: Methodology",
      "    href: /methodology",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
      "## Assumptions",
      "Body.",
      "## Limitations",
      "Body.",
    ].join("\n");

    expect(parseResearchPost("published-validation.md", body).status).toBe(
      "published",
    );
  });

  it("enforces required frontmatter fields", () => {
    const validBody = [
      "---",
      "slug: valid-post",
      "title: Valid Post",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: draft",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Project concentration dashboard",
      "    citationLabel: PROJECT_CONCENTRATION_DASHBOARD",
      "    url: /concentration",
      "    importDate: 2026-06-19",
      "    usedFor: Testing validation.",
      "relatedTools:",
      "  - label: Concentration dashboard",
      "    href: /concentration",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
    ].join("\n");

    expect(() =>
      parseResearchPost("missing-title.md", validBody.replace("title: Valid Post\n", "")),
    ).toThrow(/title/i);
    expect(() =>
      parseResearchPost("missing-slug.md", validBody.replace("slug: valid-post\n", "")),
    ).toThrow(/slug/i);
    expect(() =>
      parseResearchPost("missing-status.md", validBody.replace("status: draft\n", "")),
    ).toThrow(/status/i);
  });

  it("rejects malformed slug and date frontmatter", () => {
    const body = [
      "---",
      "slug: valid-post",
      "title: Valid Post",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: draft",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Project methodology page",
      "    citationLabel: PROJECT_METHODOLOGY_PAGE",
      "    url: /methodology",
      "    importDate: 2026-06-19",
      "    usedFor: Testing frontmatter validation.",
      "relatedTools:",
      "  - label: Methodology",
      "    href: /methodology",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
      "## Assumptions",
      "Body.",
      "## Limitations",
      "Body.",
    ].join("\n");

    expect(() =>
      parseResearchPost("bad-slug.md", body.replace("slug: valid-post", "slug: Bad Slug")),
    ).toThrow(/slug/i);
    expect(() =>
      parseResearchPost("bad-date.md", body.replace("date: 2026-06-19", "date: June 19, 2026")),
    ).toThrow(/date/i);
  });

  it("requires every source to explain how it is used", () => {
    const body = [
      "---",
      "slug: source-validation",
      "title: Source Validation",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: draft",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Project concentration dashboard",
      "    citationLabel: PROJECT_CONCENTRATION_DASHBOARD",
      "    url: /concentration",
      "relatedTools:",
      "  - label: Concentration dashboard",
      "    href: /concentration",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
    ].join("\n");

    expect(() => parseResearchPost("source-validation.md", body)).toThrow(
      /usedFor/i,
    );
  });

  it("rejects citation labels outside the approved research source registry", () => {
    const body = [
      "---",
      "slug: unsupported-source",
      "title: Unsupported Source",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: draft",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Fake Source",
      "    citationLabel: FAKE_SOURCE",
      "    url:",
      "    importDate: 2026-06-19",
      "    usedFor: Testing source validation.",
      "relatedTools:",
      "  - label: Concentration dashboard",
      "    href: /concentration",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
      "## Assumptions",
      "Body.",
      "## Limitations",
      "Body.",
    ].join("\n");

    expect(() => parseResearchPost("unsupported-source.md", body)).toThrow(
      /approved research source/i,
    );
  });

  it("requires every loaded post to distinguish analysis, assumptions, and limitations", () => {
    for (const post of getAllResearchPosts()) {
      expect(post.body).toContain("## Analysis");
      expect(post.body).toContain("## Assumptions");
      expect(post.body).toContain("## Limitations");
    }

    const incompleteBody = [
      "---",
      "slug: missing-sections",
      "title: Missing Sections",
      "subtitle: Valid subtitle",
      "date: 2026-06-19",
      "status: draft",
      "tags:",
      "  - Test",
      "summary: Valid summary.",
      "sources:",
      "  - title: Project concentration dashboard",
      "    citationLabel: PROJECT_CONCENTRATION_DASHBOARD",
      "    url: /concentration",
      "    importDate: 2026-06-19",
      "    usedFor: Testing validation.",
      "relatedTools:",
      "  - label: Concentration dashboard",
      "    href: /concentration",
      "limitationNote: Valid limitation.",
      "---",
      "## Analysis",
      "Body.",
    ].join("\n");

    expect(() => parseResearchPost("missing-sections.md", incompleteBody)).toThrow(
      /Assumptions/i,
    );
  });

  it("keeps every loaded research post free of banned finance language", () => {
    for (const post of getAllResearchPosts()) {
      const searchableText = [
        post.title,
        post.subtitle,
        post.summary,
        post.limitationNote,
        post.body,
        ...post.tags,
        ...post.sources.flatMap((source) => [
          source.title,
          source.citationLabel,
          source.usedFor,
        ]),
      ].join("\n");

      expect(validateNoBannedFinanceLanguage(searchableText)).toEqual({
        ok: true,
        errors: [],
      });
    }
  });

  it("adds original research contribution framing to the two flagship drafts", () => {
    expect(
      getResearchPostBySlug("is-the-sp-500-still-diversified")?.body,
    ).toContain("## Research contribution");
    expect(
      getResearchPostBySlug("index-inclusion-effects-are-not-magic")?.body,
    ).toContain("## Research contribution");
  });

  it("filters posts by status, tag, and search query", () => {
    const posts = getAllResearchPosts();

    expect(filterResearchPosts(posts, { status: "draft" })).toHaveLength(
      posts.length,
    );
    expect(
      filterResearchPosts(posts, { tag: "Concentration risk" }).some(
        (post) => post.slug === "is-the-sp-500-still-diversified",
      ),
    ).toBe(true);
    expect(
      filterResearchPosts(posts, { query: "passive flows" }).some(
        (post) => post.slug === "index-inclusion-effects-are-not-magic",
      ),
    ).toBe(true);
    expect(getResearchTags()).toEqual(expect.arrayContaining(["S&P 500"]));
  });

  it("calculates a minimum one-minute reading time", () => {
    expect(calculateReadingTime("short note")).toBe("1 min read");
    expect(calculateReadingTime("word ".repeat(450))).toBe("3 min read");
  });
});
