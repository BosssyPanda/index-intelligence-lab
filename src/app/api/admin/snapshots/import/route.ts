import { NextResponse } from "next/server";
import {
  buildImportPreview,
  importHoldingsSnapshot,
} from "@/lib/holdings-import";
import { requireAdminApi } from "@/lib/admin-auth";
import type { HoldingsImportMetadata } from "@/lib/holdings-validation";

type ImportRequestBody = {
  csvText?: string;
  metadata?: Partial<HoldingsImportMetadata>;
};

async function parseJsonRequest(request: Request): Promise<ImportRequestBody | null> {
  try {
    return (await request.json()) as ImportRequestBody;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const unauthorized = requireAdminApi(request);

  if (unauthorized) {
    return unauthorized;
  }

  const body = await parseJsonRequest(request);

  if (!body) {
    return NextResponse.json(
      {
        ok: false,
        errors: ["Request body must be valid JSON."],
        warnings: [],
      },
      { status: 400 },
    );
  }

  const metadata = body.metadata ?? {};
  const preview = buildImportPreview(body.csvText ?? "", metadata);

  if (!preview.ok) {
    return NextResponse.json(
      {
        ok: false,
        errors: preview.errors,
        warnings: preview.warnings,
        preview,
      },
      { status: 400 },
    );
  }

  try {
    const result = await importHoldingsSnapshot(preview, metadata);

    return NextResponse.json({
      ok: true,
      errors: [],
      warnings: result.warnings,
      preview,
      snapshotId: result.snapshotId,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        errors: [
          error instanceof Error
            ? error.message
            : "Snapshot import failed before completion.",
        ],
        warnings: preview.warnings,
        preview,
      },
      { status: 400 },
    );
  }
}
