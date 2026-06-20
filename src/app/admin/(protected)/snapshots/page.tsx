import Link from "next/link";
import { SnapshotImporter } from "@/components/admin/snapshot-importer";
import { LimitationWarning } from "@/components/research/limitation-warning";
import { PageHeader } from "@/components/research/page-header";
import { requireAdminPage } from "@/lib/admin-auth";
import {
  DEFAULT_HOLDINGS_LIMITATION_NOTE,
  listImportableIndexes,
  listSnapshotHistory,
} from "@/lib/holdings-import";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "CSV holdings snapshot importer",
};

export default async function AdminSnapshotsPage() {
  await requireAdminPage("/admin/snapshots");
  const [indexes, snapshotHistory] = await Promise.all([
    listImportableIndexes(),
    listSnapshotHistory(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Local admin"
        title="CSV holdings snapshot importer"
        description="Paste or upload dated proxy holdings snapshots, validate required source metadata, and preserve old imports for educational market-structure analysis."
      />
      <div className="mx-auto grid max-w-7xl min-w-0 gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex justify-end">
          <Link
            href="/admin/logout"
            className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Logout
          </Link>
        </div>
        <LimitationWarning
          title="Protected by basic local V1 admin auth"
          body="This route is protected by a signed local admin session for V1. Keep it local-first and add stronger production auth before public multi-user deployment."
        />
        <SnapshotImporter
          indexes={indexes}
          initialHistory={snapshotHistory}
          defaultLimitationNote={DEFAULT_HOLDINGS_LIMITATION_NOTE}
        />
      </div>
    </div>
  );
}
