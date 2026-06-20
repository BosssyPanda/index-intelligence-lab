import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type ResearchPostStatus = "draft" | "published";

export type ResearchSource = {
  title: string;
  sourceType: string;
  publisher: string;
  documentDate: string | null;
  importDate: string;
  citationLabel: string;
  url: string | null;
  usedFor: string;
};

export type RelatedTool = {
  label: string;
  href: string;
};

export type ResearchPost = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  status: ResearchPostStatus;
  tags: string[];
  summary: string;
  readingTime: string;
  sources: ResearchSource[];
  relatedTools: RelatedTool[];
  limitationNote: string;
  body: string;
};

export type ResearchPostFilters = {
  status?: ResearchPostStatus | "all";
  tag?: string;
  query?: string;
};

const RESEARCH_CONTENT_DIR = path.join(process.cwd(), "content", "research");
const REQUIRED_STRING_FIELDS = [
  "slug",
  "title",
  "subtitle",
  "date",
  "status",
  "summary",
  "limitationNote",
] as const;
const REQUIRED_BODY_HEADINGS = [
  "## Analysis",
  "## Assumptions",
  "## Limitations",
] as const;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const APPROVED_RESEARCH_SOURCES = {
  SP_US_INDICES_METHODOLOGY: {
    sourceType: "official_methodology",
    publisher: "S&P Dow Jones Indices",
    documentDate: null,
    url: "https://www.spglobal.com/spdji/en/documents/methodologies/methodology-sp-us-indices.pdf",
  },
  NASDAQ_100_METHODOLOGY: {
    sourceType: "official_methodology",
    publisher: "Nasdaq",
    documentDate: null,
    url: "https://indexes.nasdaqomx.com/docs/Methodology_NDX.pdf",
  },
  DOW_JONES_AVERAGES_METHODOLOGY: {
    sourceType: "official_methodology",
    publisher: "S&P Dow Jones Indices",
    documentDate: null,
    url: "https://www.spglobal.com/spdji/en/documents/methodologies/methodology-dj-averages.pdf",
  },
  FTSE_RUSSELL_US_INDEXES_METHODOLOGY: {
    sourceType: "official_methodology",
    publisher: "FTSE Russell",
    documentDate: null,
    url: "https://www.lseg.com/en/ftse-russell/index-resources/index-methodology",
  },
  SEC_EDGAR_API: {
    sourceType: "issuer_filing_data",
    publisher: "U.S. Securities and Exchange Commission",
    documentDate: null,
    url: "https://www.sec.gov/search-filings/edgar-application-programming-interfaces",
  },
  ETF_HOLDINGS_PROXY_SNAPSHOTS: {
    sourceType: "etf_holdings_proxy",
    publisher: "Public ETF sponsors",
    documentDate: null,
    url: null,
  },
  GREENWOOD_SAMMON_DISAPPEARING_INDEX_EFFECT: {
    sourceType: "academic_research",
    publisher: "Academic research citation pending owner review",
    documentDate: null,
    url: null,
  },
  PROJECT_METHODOLOGY_PAGE: {
    sourceType: "internal_project_reference",
    publisher: "Index Intelligence Lab",
    documentDate: "2026-06-19",
    url: "/methodology",
  },
  PROJECT_CONCENTRATION_DASHBOARD: {
    sourceType: "internal_project_reference",
    publisher: "Index Intelligence Lab",
    documentDate: "2026-06-19",
    url: "/concentration",
  },
  PROJECT_PASSIVE_FLOW_MODEL: {
    sourceType: "internal_project_reference",
    publisher: "Index Intelligence Lab",
    documentDate: "2026-06-19",
    url: "/flows",
  },
} as const;

function fail(fileName: string, message: string): never {
  throw new Error(`Invalid research post ${fileName}: ${message}`);
}

function asRequiredString(
  fileName: string,
  data: Record<string, unknown>,
  field: (typeof REQUIRED_STRING_FIELDS)[number],
) {
  const value = data[field];

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value !== "string" || value.trim().length === 0) {
    fail(fileName, `missing required frontmatter field "${field}".`);
  }

  return value.trim();
}

function parseStatus(fileName: string, value: string): ResearchPostStatus {
  if (value === "draft" || value === "published") {
    return value;
  }

  fail(fileName, `status must be "draft" or "published".`);
}

function parseSlug(fileName: string, value: string) {
  if (!SLUG_PATTERN.test(value)) {
    fail(
      fileName,
      'slug must use lowercase letters, numbers, and single hyphens only.',
    );
  }

  return value;
}

function parseDate(fileName: string, value: string) {
  if (!DATE_PATTERN.test(value)) {
    fail(fileName, 'date must use YYYY-MM-DD format.');
  }

  return value;
}

function parseTags(fileName: string, value: unknown): string[] {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.some((tag) => typeof tag !== "string" || tag.trim().length === 0)
  ) {
    fail(fileName, 'frontmatter field "tags" must be a non-empty string array.');
  }

  return value.map((tag) => tag.trim());
}

function parseSources(fileName: string, value: unknown): ResearchSource[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(fileName, 'frontmatter field "sources" must be a non-empty array.');
  }

  return value.map((source, index) => {
    if (!source || typeof source !== "object" || Array.isArray(source)) {
      fail(fileName, `source ${index + 1} must be an object.`);
    }

    const record = source as Record<string, unknown>;
    const title = record.title;
    const citationLabel = record.citationLabel;
    const usedFor = record.usedFor;
    const importDate = record.importDate;
    const url = record.url;

    if (typeof title !== "string" || title.trim().length === 0) {
      fail(fileName, `source ${index + 1} is missing title.`);
    }

    if (
      typeof citationLabel !== "string" ||
      citationLabel.trim().length === 0
    ) {
      fail(fileName, `source ${index + 1} is missing citationLabel.`);
    }

    if (typeof usedFor !== "string" || usedFor.trim().length === 0) {
      fail(fileName, `source ${index + 1} is missing usedFor.`);
    }

    if (importDate instanceof Date) {
      record.importDate = importDate.toISOString().slice(0, 10);
    }

    if (
      typeof record.importDate !== "string" ||
      !DATE_PATTERN.test(record.importDate)
    ) {
      fail(fileName, `source ${index + 1} importDate must use YYYY-MM-DD format.`);
    }

    if (
      url !== null &&
      url !== undefined &&
      (typeof url !== "string" || url.trim().length === 0)
    ) {
      fail(fileName, `source ${index + 1} url must be a string or null.`);
    }

    const normalizedCitationLabel = citationLabel.trim();
    const approvedSource =
      APPROVED_RESEARCH_SOURCES[
        normalizedCitationLabel as keyof typeof APPROVED_RESEARCH_SOURCES
      ];
    const normalizedUrl = typeof url === "string" ? url.trim() : null;

    if (approvedSource === undefined) {
      fail(
        fileName,
        `source ${index + 1} citationLabel must be in the approved research source registry.`,
      );
    }

    if (approvedSource.url !== normalizedUrl) {
      fail(
        fileName,
        `source ${index + 1} url must match the approved research source registry.`,
      );
    }

    return {
      title: title.trim(),
      sourceType: approvedSource.sourceType,
      publisher: approvedSource.publisher,
      documentDate: approvedSource.documentDate,
      importDate: record.importDate,
      citationLabel: normalizedCitationLabel,
      url: normalizedUrl,
      usedFor: usedFor.trim(),
    };
  });
}

function parseRelatedTools(fileName: string, value: unknown): RelatedTool[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(fileName, 'frontmatter field "relatedTools" must be a non-empty array.');
  }

  return value.map((tool, index) => {
    if (!tool || typeof tool !== "object" || Array.isArray(tool)) {
      fail(fileName, `related tool ${index + 1} must be an object.`);
    }

    const record = tool as Record<string, unknown>;
    const label = record.label;
    const href = record.href;

    if (typeof label !== "string" || label.trim().length === 0) {
      fail(fileName, `related tool ${index + 1} is missing label.`);
    }

    if (typeof href !== "string" || !href.trim().startsWith("/")) {
      fail(fileName, `related tool ${index + 1} href must be an internal path.`);
    }

    return {
      label: label.trim(),
      href: href.trim(),
    };
  });
}

export function calculateReadingTime(markdown: string) {
  const wordCount = markdown
    .replace(/`{1,3}[^`]*`{1,3}/g, " ")
    .replace(/[#_*[\]()>-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));

  return `${minutes} min read`;
}

export function parseResearchPost(
  fileName: string,
  rawFile: string,
): ResearchPost {
  const parsed = matter(rawFile);
  const data = parsed.data as Record<string, unknown>;

  for (const field of REQUIRED_STRING_FIELDS) {
    asRequiredString(fileName, data, field);
  }

  const slug = parseSlug(fileName, asRequiredString(fileName, data, "slug"));
  const date = parseDate(fileName, asRequiredString(fileName, data, "date"));
  const status = parseStatus(fileName, asRequiredString(fileName, data, "status"));
  const tags = parseTags(fileName, data.tags);
  const sources = parseSources(fileName, data.sources);
  const relatedTools = parseRelatedTools(fileName, data.relatedTools);
  const body = parsed.content.trim();

  if (body.length === 0) {
    fail(fileName, "body content is required.");
  }

  for (const heading of REQUIRED_BODY_HEADINGS) {
    if (!body.includes(heading)) {
      fail(fileName, `body must include required section heading "${heading}".`);
    }
  }

  return {
    slug,
    title: asRequiredString(fileName, data, "title"),
    subtitle: asRequiredString(fileName, data, "subtitle"),
    date,
    status,
    tags,
    summary: asRequiredString(fileName, data, "summary"),
    readingTime: calculateReadingTime(body),
    sources,
    relatedTools,
    limitationNote: asRequiredString(fileName, data, "limitationNote"),
    body,
  };
}

export function getAllResearchPosts(): ResearchPost[] {
  if (!fs.existsSync(RESEARCH_CONTENT_DIR)) {
    return [];
  }

  const posts = fs
    .readdirSync(RESEARCH_CONTENT_DIR)
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const rawFile = fs.readFileSync(
        path.join(RESEARCH_CONTENT_DIR, fileName),
        "utf8",
      );

      return parseResearchPost(fileName, rawFile);
    })
    .sort((a, b) => {
      const dateOrder = b.date.localeCompare(a.date);
      return dateOrder === 0 ? a.title.localeCompare(b.title) : dateOrder;
    });
  const duplicateSlug = posts.find((post, index) => {
    return posts.findIndex((candidate) => candidate.slug === post.slug) !== index;
  });

  if (duplicateSlug) {
    throw new Error(`Duplicate research post slug: ${duplicateSlug.slug}`);
  }

  return posts;
}

export function getResearchPostBySlug(slug: string) {
  return getAllResearchPosts().find((post) => post.slug === slug) ?? null;
}

export function getResearchTags() {
  return Array.from(
    new Set(getAllResearchPosts().flatMap((post) => post.tags)),
  ).sort((a, b) => a.localeCompare(b));
}

export function filterResearchPosts(
  posts: ResearchPost[],
  filters: ResearchPostFilters,
) {
  const status = filters.status && filters.status !== "all" ? filters.status : null;
  const tag = filters.tag?.trim().toLowerCase() || null;
  const query = filters.query?.trim().toLowerCase() || null;

  return posts.filter((post) => {
    if (status && post.status !== status) {
      return false;
    }

    if (tag && !post.tags.some((postTag) => postTag.toLowerCase() === tag)) {
      return false;
    }

    if (query) {
      const searchable = [
        post.title,
        post.subtitle,
        post.summary,
        ...post.tags,
        ...post.relatedTools.map((tool) => tool.label),
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });
}
