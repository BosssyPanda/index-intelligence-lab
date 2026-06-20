export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-muted md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-semibold text-foreground">Index Intelligence Lab</p>
          <p className="mt-2 max-w-2xl leading-6">
            A college-application portfolio project about index methodology,
            passive flows, concentration, and market-structure risk.
          </p>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
          V1 / local-first research platform
        </p>
      </div>
    </footer>
  );
}
