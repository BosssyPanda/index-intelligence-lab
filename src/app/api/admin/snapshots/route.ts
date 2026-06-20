import { NextResponse } from "next/server";
import { listSnapshotHistory } from "@/lib/holdings-import";
import { requireAdminApi } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const unauthorized = requireAdminApi(request);

  if (unauthorized) {
    return unauthorized;
  }

  const snapshots = await listSnapshotHistory();

  return NextResponse.json({
    ok: true,
    errors: [],
    warnings: [],
    snapshots,
  });
}
