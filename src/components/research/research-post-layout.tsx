import ReactMarkdown, { type Components } from "react-markdown";
import { ResearchPanel } from "@/components/design/research-panel";
import { MotionReveal } from "@/components/motion/motion-reveal";
import type { ResearchPost } from "@/lib/research";
import { LimitationBox } from "@/components/research/limitation-box";
import { RelatedToolLinks } from "@/components/research/related-tool-links";
import { ResearchStatusBadge } from "@/components/research/research-status-badge";
import { SourceList } from "@/components/research/source-list";

type ResearchPostLayoutProps = {
  post: ResearchPost;
};

const markdownComponents: Components = {
  h2: ({ children }) => (
    <h2 className="mt-12 text-2xl font-semibold tracking-normal text-foreground">
      {children}
    </h2>
  ),
  p: ({ children }) => (
    <p className="mt-5 text-base leading-8 text-muted">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-8 text-muted">
      {children}
    </ul>
  ),
  li: ({ children }) => <li>{children}</li>,
  code: ({ children }) => (
    <code className="break-words rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs text-accent">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="mt-4 max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded border border-border bg-background p-4 text-sm leading-6 text-accent">
      {children}
    </pre>
  ),
};

export function ResearchPostLayout({ post }: ResearchPostLayoutProps) {
  return (
    <article>
      <section className="border-b border-border bg-surface/65 px-4 py-12 sm:px-6 lg:px-8">
        <MotionReveal className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <ResearchStatusBadge status={post.status} />
            <span className="iil-eyebrow text-muted">
              {post.date} · {post.readingTime}
            </span>
          </div>
          <div>
            <p className="iil-eyebrow text-accent">
              Research note
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg">
              {post.subtitle}
            </p>
          </div>
          <p className="iil-panel-muted max-w-4xl p-4 text-sm leading-6 text-muted">
            {post.summary}
          </p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-1 text-xs text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </MotionReveal>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8">
        <ResearchPanel className="min-w-0 p-6 sm:p-8">
          <ReactMarkdown components={markdownComponents}>
            {post.body}
          </ReactMarkdown>
        </ResearchPanel>
        <aside className="grid h-fit gap-5">
          <ResearchPanel>
            <p className="iil-eyebrow text-accent">
              Related tools
            </p>
            <h2 className="mt-3 text-xl font-semibold">Continue the analysis</h2>
            <div className="mt-4">
              <RelatedToolLinks tools={post.relatedTools} />
            </div>
          </ResearchPanel>
          <LimitationBox
            tone="warning"
            title="Post limitation note"
            body={post.limitationNote}
          />
        </aside>
        <div className="lg:col-span-2">
          <SourceList sources={post.sources} />
        </div>
        <footer
          aria-label="Research note disclaimer"
          className="iil-warning p-5 lg:col-span-2"
        >
          <div className="max-w-4xl">
            <p className="iil-eyebrow text-warning">
              Not investment advice
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">
              Index Intelligence Lab is educational market-structure research.
              This research note is not investment advice, not a price
              prediction, and not a recommendation about any security. It does
              not consider any reader's financial situation, should not be used
              for trading, portfolio, or investment decisions, and does not
              replace professional financial, legal, tax, or investment advice.
            </p>
          </div>
        </footer>
      </div>
    </article>
  );
}
