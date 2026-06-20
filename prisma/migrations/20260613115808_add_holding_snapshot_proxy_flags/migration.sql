-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_HoldingSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "indexId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "proxyInstrumentTicker" TEXT,
    "proxyInstrumentName" TEXT,
    "snapshotDate" DATETIME NOT NULL,
    "importDate" DATETIME NOT NULL,
    "totalWeight" DECIMAL,
    "status" TEXT NOT NULL,
    "isProxyData" BOOLEAN NOT NULL DEFAULT true,
    "isOfficialIndexData" BOOLEAN NOT NULL DEFAULT false,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HoldingSnapshot_indexId_fkey" FOREIGN KEY ("indexId") REFERENCES "indexes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "HoldingSnapshot_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_HoldingSnapshot" ("createdAt", "id", "importDate", "indexId", "limitationNote", "proxyInstrumentName", "proxyInstrumentTicker", "snapshotDate", "sourceId", "status", "totalWeight", "updatedAt") SELECT "createdAt", "id", "importDate", "indexId", "limitationNote", "proxyInstrumentName", "proxyInstrumentTicker", "snapshotDate", "sourceId", "status", "totalWeight", "updatedAt" FROM "HoldingSnapshot";
DROP TABLE "HoldingSnapshot";
ALTER TABLE "new_HoldingSnapshot" RENAME TO "HoldingSnapshot";
CREATE INDEX "HoldingSnapshot_indexId_idx" ON "HoldingSnapshot"("indexId");
CREATE INDEX "HoldingSnapshot_sourceId_idx" ON "HoldingSnapshot"("sourceId");
CREATE INDEX "HoldingSnapshot_snapshotDate_idx" ON "HoldingSnapshot"("snapshotDate");
CREATE INDEX "HoldingSnapshot_status_idx" ON "HoldingSnapshot"("status");
CREATE UNIQUE INDEX "HoldingSnapshot_indexId_sourceId_proxyInstrumentTicker_snapshotDate_key" ON "HoldingSnapshot"("indexId", "sourceId", "proxyInstrumentTicker", "snapshotDate");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
