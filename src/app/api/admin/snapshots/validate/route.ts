import { NextResponse } from "next/server";
import {
  type HoldingsImportMetadata,
} from "@/lib/holdings-validation";
import { buildImportPreview } from "@/lib/holdings-import";
import { requireAdminApi } from "@/lib/admin-auth";

type ValidateRequestBody = {
  csvText?: string;
  metadata?: Partial<HoldingsImportMetadata>;
};

async function parseJsonRequest(request: Request): Promise<ValidateRequestBody | null> {
  try {
    return (await request.json()) as ValidateRequestBody;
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

  const preview = buildImportPreview(body.csvText ?? "", body.metadata ?? {});
  const status = preview.ok ? 200 : 400;

  return NextResponse.json(
    {
      ok: preview.ok,
      errors: preview.errors,
      warnings: preview.warnings,
      preview,
    },
    { status },
  );
}
