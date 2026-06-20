import ReactMarkdown, { type Components } from "react-markdown";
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
    <h2 className="mt-10 text-2xl font-semibold tracking-normal">
      {children}
    </h2>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-sm leading-7 text-muted sm:text-base">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-muted sm:text-base">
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
      <section className="border-b border-border bg-surface/40 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <ResearchStatusBadge status={post.status} />
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
              {post.date} · {post.readingTime}
            </span>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
              Research note
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg">
              {post.subtitle}
            </p>
          </div>
          <p className="max-w-4xl rounded border border-border bg-surface p-4 text-sm leading-6 text-muted">
            {post.summary}
          </p>
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-border bg-surface-2 px-2 py-1 text-xs text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:px-8">
        <div className="min-w-0 rounded-lg border border-border bg-surface p-6">
          <ReactMarkdown components={markdownComponents}>
            {post.body}
          </ReactMarkdown>
        </div>
        <aside className="grid h-fit gap-5">
          <section className="rounded-lg border border-border bg-surface p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Related tools
            </p>
            <h2 className="mt-3 text-xl font-semibold">Continue the analysis</h2>
            <div className="mt-4">
              <RelatedToolLinks tools={post.relatedTools} />
            </div>
          </section>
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
          className="rounded-lg border border-warning/40 bg-warning/10 p-5 lg:col-span-2"
        >
          <div className="max-w-4xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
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
