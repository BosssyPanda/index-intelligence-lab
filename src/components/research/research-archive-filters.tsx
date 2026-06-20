import Link from "next/link";
import { ResearchPanel } from "@/components/design/research-panel";
import type { ResearchPostStatus } from "@/lib/research";

type ResearchArchiveFiltersProps = {
  selectedStatus?: ResearchPostStatus | "all";
  selectedTag?: string;
  tags: string[];
};

function filterHref(status?: string, tag?: string) {
  const params = new URLSearchParams();

  if (status && status !== "all") {
    params.set("status", status);
  }

  if (tag) {
    params.set("tag", tag);
  }

  const query = params.toString();
  return query ? `/research?${query}` : "/research";
}

function filterClass(isActive: boolean) {
  return [
    "border px-3 py-2 text-sm transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    isActive
      ? "border-accent/40 bg-accent-soft text-accent"
      : "border-border text-muted hover:bg-surface-2 hover:text-foreground",
  ].join(" ");
}

export function ResearchArchiveFilters({
  selectedStatus = "all",
  selectedTag,
  tags,
}: ResearchArchiveFiltersProps) {
  const isAllStatusActive = selectedStatus === "all";
  const isDraftActive = selectedStatus === "draft";
  const isPublishedActive = selectedStatus === "published";
  const isAllTagsActive = !selectedTag;

  return (
    <ResearchPanel
      as="section"
      aria-label="Research filters"
    >
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
        Filters
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[0.55fr_1fr]">
        <div>
          <h2 className="text-base font-semibold">Status</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={filterHref("all", selectedTag)}
              aria-current={isAllStatusActive ? "page" : undefined}
              className={filterClass(isAllStatusActive)}
            >
              All
            </Link>
            <Link
              href={filterHref("draft", selectedTag)}
              aria-current={isDraftActive ? "page" : undefined}
              className={filterClass(isDraftActive)}
            >
              Draft
            </Link>
            <Link
              href={filterHref("published", selectedTag)}
              aria-current={isPublishedActive ? "page" : undefined}
              className={filterClass(isPublishedActive)}
            >
              Published
            </Link>
          </div>
        </div>
        <div>
          <h2 className="text-base font-semibold">Tags</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={filterHref(selectedStatus)}
              aria-current={isAllTagsActive ? "page" : undefined}
              className={filterClass(isAllTagsActive)}
            >
              All tags
            </Link>
            {tags.map((tag) => (
              <Link
                key={tag}
                href={filterHref(selectedStatus, tag)}
                aria-current={selectedTag === tag ? "page" : undefined}
                className={filterClass(selectedTag === tag)}
              >
                {tag}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </ResearchPanel>
  );
}
