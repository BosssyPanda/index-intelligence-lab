import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/admin/snapshots/route";
import { POST as importSnapshot } from "@/app/api/admin/snapshots/import/route";
import { POST as validateSnapshot } from "@/app/api/admin/snapshots/validate/route";
import { prisma } from "@/lib/db";
import { ADMIN_SESSION_COOKIE_NAME } from "@/lib/admin-auth-constants";
import { createAdminSessionCookieValue } from "@/lib/admin-auth";
import { DEFAULT_HOLDINGS_LIMITATION_NOTE } from "@/lib/holdings-import";

const PROXY_TICKER = "PH5_API_PROXY";
const SOURCE_LABEL = "PHASE_5_API_SOURCE";

const validCsv = `ticker,companyName,weightPercent,sector
DEMO_API_A,Demo API Alpha,50,Technology
DEMO_API_B,Demo API Beta,30,Industrials
DEMO_API_C,Demo API Gamma,20,Health Care`;

const metadata = {
  indexCode: "SP500",
  proxyInstrumentTicker: PROXY_TICKER,
  proxyInstrumentName: "Phase 5 API Proxy",
  sourceName: "Phase 5 API Source",
  sourceType: "etf_holdings_proxy",
  sourceUrl: "https://example.test/api-holdings.csv",
  citationLabel: SOURCE_LABEL,
  snapshotDate: "2026-06-04",
  limitationNote: DEFAULT_HOLDINGS_LIMITATION_NOTE,
  makeActive: true,
};

const adminEnv = {
  ADMIN_PASSWORD: "phase-8-api-password",
  ADMIN_SESSION_SECRET: "phase-8-api-session-secret-at-least-32-characters",
};

function withAdminEnv() {
  process.env.ADMIN_PASSWORD = adminEnv.ADMIN_PASSWORD;
  process.env.ADMIN_SESSION_SECRET = adminEnv.ADMIN_SESSION_SECRET;
}

async function cleanupApiRows() {
  await prisma.holdingSnapshot.deleteMany({
    where: { proxyInstrumentTicker: PROXY_TICKER },
  });
  await prisma.adminAuditLog.deleteMany({
    where: {
      action: "holding_snapshot_import",
      detailJson: { contains: PROXY_TICKER },
    },
  });
  await prisma.security.deleteMany({
    where: { ticker: { startsWith: "DEMO_API_" } },
  });
  await prisma.dataSource.deleteMany({
    where: { citationLabel: SOURCE_LABEL },
  });
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/admin/snapshots", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function authenticatedJsonRequest(body: unknown) {
  const token = createAdminSessionCookieValue(adminEnv);

  return new Request("http://localhost/api/admin/snapshots", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}`,
    },
    body: JSON.stringify(body),
  });
}

function authenticatedMalformedJsonRequest() {
  const token = createAdminSessionCookieValue(adminEnv);

  return new Request("http://localhost/api/admin/snapshots", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}`,
    },
    body: "{bad-json",
  });
}

function authenticatedGetRequest() {
  const token = createAdminSessionCookieValue(adminEnv);

  return new Request("http://localhost/api/admin/snapshots", {
    method: "GET",
    headers: {
      cookie: `${ADMIN_SESSION_COOKIE_NAME}=${token}`,
    },
  });
}

describe("snapshot admin API routes", () => {
  beforeEach(async () => {
    withAdminEnv();
    await cleanupApiRows();
  });

  afterAll(async () => {
    await cleanupApiRows();
    await prisma.$disconnect();
  });

  it("validation endpoint rejects bad CSV with structured errors", async () => {
    const response = await validateSnapshot(
      authenticatedJsonRequest({
        csvText: "ticker,companyName,weightPercent\nDEMO_API_A,Demo API Alpha,-1",
        metadata,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.ok).toBe(false);
    expect(body.errors.join(" ")).toMatch(/negative/i);
  });

  it("import endpoint imports valid CSV and returns a snapshot id", async () => {
    const response = await importSnapshot(
      authenticatedJsonRequest({
        csvText: validCsv,
        metadata,
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.snapshotId).toEqual(expect.any(String));

    const snapshot = await prisma.holdingSnapshot.findUniqueOrThrow({
      where: { id: body.snapshotId },
      include: { holdings: true },
    });
    expect(snapshot.holdings).toHaveLength(3);
    expect(snapshot.status).toBe("active");
  });

  it("history endpoint returns imported proxy snapshot metadata", async () => {
    await importSnapshot(authenticatedJsonRequest({ csvText: validCsv, metadata }));

    const response = await GET(authenticatedGetRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(
      body.snapshots.some(
        (snapshot: { proxyInstrumentTicker: string }) =>
          snapshot.proxyInstrumentTicker === PROXY_TICKER,
      ),
    ).toBe(true);
  });

  it("returns 401 JSON for unauthenticated admin API requests", async () => {
    const [historyResponse, validateResponse, importResponse] = await Promise.all([
      GET(new Request("http://localhost/api/admin/snapshots")),
      validateSnapshot(jsonRequest({ csvText: validCsv, metadata })),
      importSnapshot(jsonRequest({ csvText: validCsv, metadata })),
    ]);

    await expect(historyResponse.json()).resolves.toEqual(
      expect.objectContaining({ ok: false, error: "Unauthorized" }),
    );
    expect(historyResponse.status).toBe(401);
    expect(validateResponse.status).toBe(401);
    expect(importResponse.status).toBe(401);
  });

  it("returns structured errors for authenticated malformed JSON", async () => {
    const [validateResponse, importResponse] = await Promise.all([
      validateSnapshot(authenticatedMalformedJsonRequest()),
      importSnapshot(authenticatedMalformedJsonRequest()),
    ]);

    await expect(validateResponse.json()).resolves.toEqual({
      ok: false,
      errors: ["Request body must be valid JSON."],
      warnings: [],
    });
    await expect(importResponse.json()).resolves.toEqual({
      ok: false,
      errors: ["Request body must be valid JSON."],
      warnings: [],
    });
    expect(validateResponse.status).toBe(400);
    expect(importResponse.status).toBe(400);
  });
});
