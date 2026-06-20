import { EmptyState } from "@/components/design/empty-state";
import { PageShell } from "@/components/design/page-shell";
import { ResearchPanel } from "@/components/design/research-panel";
import { MotionReveal } from "@/components/motion/motion-reveal";
import { EditorialPolicyCard } from "@/components/research/editorial-policy-card";
import { PageHeader } from "@/components/research/page-header";
import { ResearchArchiveFilters } from "@/components/research/research-archive-filters";
import { ResearchCard } from "@/components/research/research-card";
import {
  filterResearchPosts,
  getAllResearchPosts,
  getResearchTags,
  type ResearchPostStatus,
} from "@/lib/research";

export const metadata = {
  title: "Research Archive",
};

type SearchParamValue = string | string[] | undefined;

type ResearchPageProps = {
  searchParams?: Promise<Record<string, SearchParamValue>>;
};

function firstParam(value: SearchParamValue) {
  return Array.isArray(value) ? value[0] : value;
}

function parseStatus(value: SearchParamValue): ResearchPostStatus | "all" {
  const status = firstParam(value);
  return status === "draft" || status === "published" ? status : "all";
}

export default async function ResearchPage({
  searchParams,
}: ResearchPageProps = {}) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const selectedStatus = parseStatus(resolvedSearchParams.status);
  const selectedTag = firstParam(resolvedSearchParams.tag);
  const query = firstParam(resolvedSearchParams.query);
  const posts = getAllResearchPosts();
  const filteredPosts = filterResearchPosts(posts, {
    status: selectedStatus,
    tag: selectedTag,
    query,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Research Archive"
        title="Research Archive"
        description="Original research notes on index rules, passive flows, concentration risk, and market-structure mechanics."
      />
      <PageShell className="grid gap-7">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <EditorialPolicyCard />
          <ResearchPanel tone="elevated">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
              Owner workflow
            </p>
            <h2 className="mt-3 text-xl font-semibold">Research workflow</h2>
            <h3 className="mt-2 text-base font-semibold text-muted">
              Directed questions, visible assumptions
            </h3>
            <p className="mt-4 text-sm leading-7 text-muted">
              AI assists with implementation and first-draft structuring. The
              project owner directs research questions, model design, source
              selection, assumption review, and publication approval. This
              project is not a black-box AI stock recommender.
            </p>
          </ResearchPanel>
        </div>

        <ResearchArchiveFilters
          selectedStatus={selectedStatus}
          selectedTag={selectedTag}
          tags={getResearchTags()}
        />

        <section>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-normal">
                Research notes
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Showing {filteredPosts.length} of {posts.length} local
                research notes.
              </p>
            </div>
          </div>
          {filteredPosts.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredPosts.map((post, index) => (
                <MotionReveal key={post.slug} delay={index * 0.03}>
                  <ResearchCard post={post} />
                </MotionReveal>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching notes"
              body="No research notes match the selected filters."
            />
          )}
        </section>

        <ResearchPanel tone="elevated">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
            Provenance policy
          </p>
          <h2 className="mt-3 text-xl font-semibold">Source discipline</h2>
          <h3 className="mt-2 text-base font-semibold text-muted">
            Every note must carry its evidence boundary
          </h3>
          <div className="mt-4 grid gap-3 text-sm leading-6 text-muted md:grid-cols-2">
            <p>Each post must include sources and a short explanation of how each source is used.</p>
            <p>Each post must include model assumptions, a limitation note, and no investment-advice language.</p>
            <p>Methodology sources explain rules; they do not provide live constituent or weight files inside this project.</p>
            <p>Proxy holdings, if used later, must remain labeled as proxy snapshots with dates and limitations.</p>
          </div>
        </ResearchPanel>
      </PageShell>
    </div>
  );
}
