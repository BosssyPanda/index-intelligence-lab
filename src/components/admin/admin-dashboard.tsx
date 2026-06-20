import Link from "next/link";
import type {
  AdminDashboardStatus,
  AdminStatusLevel,
  SnapshotFreshnessStatus,
  WeightQualityStatus,
} from "@/lib/admin-status";

type AdminDashboardProps = {
  status: AdminDashboardStatus;
};

const quickLinks = [
  "/admin/snapshots",
  "/methodology",
  "/concentration",
  "/flows",
  "/research",
] as const;

const freshnessPolicy = [
  ["Holdings snapshots", "Weekly/manual review for V1 proxy data."],
  ["Market data", "Daily/manual later; future API only after V1 approval."],
  ["SEC data", "Weekly/monthly future review cadence."],
  ["Methodology docs", "Manual review when providers update methodology."],
  ["Research posts", "Manual editorial approval before publication."],
] as const;

function statusClass(status: AdminStatusLevel | SnapshotFreshnessStatus | WeightQualityStatus) {
  if (status === "ready" || status === "fresh" || status === "clean") {
    return "border-accent/40 bg-accent-soft text-accent";
  }

  if (status === "missing" || status === "stale" || status === "invalid") {
    return "border-[#f08a8a]/60 bg-[#3a1414]/40 text-[#ffb3b3]";
  }

  return "border-warning/40 bg-warning/10 text-warning";
}

function formatWeight(percent: number | null) {
  return percent === null ? "Not available" : `${percent.toFixed(2)}%`;
}

function yesNo(value: boolean) {
  return value ? "yes" : "no";
}

export function AdminDashboard({ status }: AdminDashboardProps) {
  return (
    <div>
      <section className="border-b border-border bg-surface/40 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
                Local admin
              </p>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-normal sm:text-5xl">
                Admin Control Room
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg">
                Signed local admin protection for snapshot imports, data
                freshness checks, and V1 audit readiness. Admin tools do not change the
                project&apos;s educational, not-investment-advice policy.
              </p>
            </div>
            <Link
              href="/admin/logout"
              className="w-fit rounded border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Logout
            </Link>
          </div>
          <div className="rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
            Local-first/admin-only area. This is basic local V1 protection, not
            a public multi-user account system. Add stronger production auth
            before any public multi-user deployment.
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:px-8">
        {!status.databaseOk ? (
          <section className="rounded-lg border border-[#f08a8a]/60 bg-[#3a1414]/40 p-5 text-sm leading-6 text-[#ffd0d0]">
            <h2 className="text-lg font-semibold text-foreground">
              Database status failed closed
            </h2>
            <p className="mt-2">
              Admin status could not read Prisma data. Public pages may still
              render fallback educational content, but snapshot readiness,
              importer readiness, and proxy-context status require database
              access before V1 approval.
            </p>
          </section>
        ) : null}

        <section className="rounded-lg border border-border bg-surface p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            V1 audit
          </p>
          <h2 className="mt-3 text-xl font-semibold">V1 readiness</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {status.readinessChecklist.map((item) => (
              <article
                key={item.label}
                className="rounded border border-border bg-surface-2 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-semibold">{item.label}</h3>
                  <span
                    className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${statusClass(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-label="Snapshot status overview"
          className="rounded-lg border border-border bg-surface p-5"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Active HoldingSnapshot records
          </p>
          <h2 className="mt-3 text-xl font-semibold">Snapshot status overview</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Active proxy snapshots feed V1 concentration and flow context.
            Stale, missing, or incomplete metadata remains visible for review.
          </p>
          {status.activeSnapshots.length > 0 ? (
            <div className="mt-5 max-w-full overflow-x-auto">
              <table className="min-w-[1480px] border-collapse text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-[0.16em] text-muted">
                  <tr>
                    <th className="px-3 py-3 font-medium">Index</th>
                    <th className="px-3 py-3 font-medium">Proxy</th>
                    <th className="px-3 py-3 font-medium">Source</th>
                    <th className="px-3 py-3 font-medium">Snapshot date</th>
                    <th className="px-3 py-3 font-medium">Import date</th>
                    <th className="px-3 py-3 text-right font-medium">Rows</th>
                    <th className="px-3 py-3 text-right font-medium">Stored total</th>
                    <th className="px-3 py-3 text-right font-medium">Computed total</th>
                    <th className="px-3 py-3 font-medium">Freshness</th>
                    <th className="px-3 py-3 font-medium">Weight quality</th>
                    <th className="px-3 py-3 font-medium">Primary context</th>
                    <th className="px-3 py-3 font-medium">V1 eligible</th>
                    <th className="px-3 py-3 font-medium">Limitation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {status.activeSnapshots.map((snapshot) => (
                    <tr key={snapshot.id} className="align-top">
                      <td className="px-3 py-3">
                        <span className="font-mono text-xs text-accent">
                          {snapshot.indexCode}
                        </span>
                        <br />
                        <span className="text-muted">{snapshot.indexName}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-mono text-xs text-accent">
                          {snapshot.proxyInstrumentTicker ?? "Not provided"}
                        </span>
                        <br />
                        <span className="text-muted">
                          {snapshot.proxyInstrumentName ?? "Not provided"}
                        </span>
                        <br />
                        <span className="mt-2 inline-block font-mono text-xs text-muted">
                          Proxy: {yesNo(snapshot.isProxyData)}
                        </span>
                        <br />
                        <span className="font-mono text-xs text-muted">
                          Official: {yesNo(snapshot.isOfficialIndexData)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span>{snapshot.sourceName}</span>
                        <br />
                        <span className="font-mono text-xs text-muted">
                          {snapshot.sourceType}
                        </span>
                        <br />
                        <span className="break-all font-mono text-xs text-accent">
                          {snapshot.sourceUrl ?? snapshot.citationLabel}
                        </span>
                        <p className="mt-2 max-w-[280px] text-xs leading-5 text-muted">
                          {snapshot.sourceLimitationNote}
                        </p>
                      </td>
                      <td className="px-3 py-3">{snapshot.snapshotDate}</td>
                      <td className="px-3 py-3">{snapshot.importDate}</td>
                      <td className="px-3 py-3 text-right font-mono text-xs">
                        {snapshot.holdingCount}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs">
                        {formatWeight(snapshot.weightQuality.totalWeightPercent)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-xs">
                        {formatWeight(snapshot.computedWeightQuality.totalWeightPercent)}
                        {snapshot.storedVsComputedWeightDifference !== null ? (
                          <span className="mt-2 block text-muted">
                            delta{" "}
                            {(snapshot.storedVsComputedWeightDifference * 100).toFixed(
                              4,
                            )}
                            pp
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${statusClass(snapshot.freshness.status)}`}
                        >
                          {snapshot.freshness.status}
                        </span>
                        <br />
                        <span className="mt-2 inline-block text-xs text-muted">
                          {snapshot.freshness.label}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${statusClass(snapshot.computedWeightQuality.status)}`}
                        >
                          {snapshot.computedWeightQuality.status}
                        </span>
                        {snapshot.holdingWeightWarnings.length > 0 ? (
                          <p className="mt-2 max-w-[220px] text-xs leading-5 text-muted">
                            {snapshot.holdingWeightWarnings.join(" ")}
                          </p>
                        ) : null}
                        {snapshot.holdingWeightErrors.length > 0 ? (
                          <p className="mt-2 max-w-[220px] text-xs leading-5 text-[#ffb3b3]">
                            {snapshot.holdingWeightErrors.join(" ")}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${
                            snapshot.isPrimaryDashboardSnapshot
                              ? "border-accent/40 bg-accent-soft text-accent"
                              : "border-warning/40 bg-warning/10 text-warning"
                          }`}
                        >
                          {snapshot.isPrimaryDashboardSnapshot ? "primary" : "secondary"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${
                            snapshot.v1Eligible
                              ? "border-accent/40 bg-accent-soft text-accent"
                              : "border-warning/40 bg-warning/10 text-warning"
                          }`}
                        >
                          {snapshot.v1Eligible ? "eligible" : "review"}
                        </span>
                      </td>
                      <td className="max-w-[340px] px-3 py-3 text-muted">
                        {snapshot.limitationNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 rounded border border-warning/40 bg-warning/10 p-4 text-sm leading-6 text-muted">
              No active holdings snapshots are available.
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
          <section className="rounded-lg border border-border bg-surface p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Freshness policy
            </p>
            <h2 className="mt-3 text-xl font-semibold">Data freshness policy</h2>
            <div className="mt-5 grid gap-3">
              {freshnessPolicy.map(([label, detail]) => (
                <div
                  key={label}
                  className="rounded border border-border bg-surface-2 p-4"
                >
                  <h3 className="font-semibold">{label}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Missing data warnings
            </p>
            <h2 className="mt-3 text-xl font-semibold">Warnings</h2>
            {status.warnings.length > 0 ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                {status.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded border border-accent/30 bg-accent-soft p-4 text-sm leading-6 text-muted">
                No high-priority admin status warnings are present.
              </p>
            )}
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1fr]">
          <section className="rounded-lg border border-border bg-surface p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              Navigation
            </p>
            <h2 className="mt-3 text-xl font-semibold">Quick links</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {quickLinks.map((href) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded border border-border px-3 py-2 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {href}
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-warning/40 bg-warning/10 p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-warning">
              Admin notes
            </p>
            <h2 className="mt-3 text-xl font-semibold">V1 protection boundary</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Admin is protected by a local signed cookie for V1. This is not a
              public account system, and stronger production auth should be
              added before any public multi-user deployment. Admin tools do not
              change the project&apos;s source, limitation, proxy snapshot, or
              not-investment-advice policy.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
