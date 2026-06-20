/*
  Warnings:

  - Added the required column `snapshotKey` to the `HoldingSnapshot` table without a default value. This is not possible if the table is not empty.
  - Added the required column `snapshotKey` to the `MarketDataSnapshot` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_HoldingSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "snapshotKey" TEXT NOT NULL,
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
INSERT INTO "new_HoldingSnapshot" ("createdAt", "id", "importDate", "indexId", "isOfficialIndexData", "isProxyData", "limitationNote", "proxyInstrumentName", "proxyInstrumentTicker", "snapshotDate", "sourceId", "status", "totalWeight", "updatedAt") SELECT "createdAt", "id", "importDate", "indexId", "isOfficialIndexData", "isProxyData", "limitationNote", "proxyInstrumentName", "proxyInstrumentTicker", "snapshotDate", "sourceId", "status", "totalWeight", "updatedAt" FROM "HoldingSnapshot";
DROP TABLE "HoldingSnapshot";
ALTER TABLE "new_HoldingSnapshot" RENAME TO "HoldingSnapshot";
CREATE UNIQUE INDEX "HoldingSnapshot_snapshotKey_key" ON "HoldingSnapshot"("snapshotKey");
CREATE INDEX "HoldingSnapshot_snapshotKey_idx" ON "HoldingSnapshot"("snapshotKey");
CREATE INDEX "HoldingSnapshot_indexId_idx" ON "HoldingSnapshot"("indexId");
CREATE INDEX "HoldingSnapshot_sourceId_idx" ON "HoldingSnapshot"("sourceId");
CREATE INDEX "HoldingSnapshot_snapshotDate_idx" ON "HoldingSnapshot"("snapshotDate");
CREATE INDEX "HoldingSnapshot_status_idx" ON "HoldingSnapshot"("status");
CREATE UNIQUE INDEX "HoldingSnapshot_indexId_sourceId_proxyInstrumentTicker_snapshotDate_key" ON "HoldingSnapshot"("indexId", "sourceId", "proxyInstrumentTicker", "snapshotDate");
CREATE TABLE "new_MarketDataSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "snapshotKey" TEXT NOT NULL,
    "securityId" TEXT,
    "indexId" TEXT,
    "sourceId" TEXT NOT NULL,
    "snapshotDate" DATETIME NOT NULL,
    "marketCap" DECIMAL,
    "floatPercent" DECIMAL,
    "floatAdjustedMarketCap" DECIMAL,
    "averageDailyDollarVolume" DECIMAL,
    "volatility" DECIMAL,
    "importDate" DATETIME NOT NULL,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MarketDataSnapshot_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MarketDataSnapshot_indexId_fkey" FOREIGN KEY ("indexId") REFERENCES "indexes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MarketDataSnapshot_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_MarketDataSnapshot" ("averageDailyDollarVolume", "createdAt", "floatAdjustedMarketCap", "floatPercent", "id", "importDate", "indexId", "limitationNote", "marketCap", "securityId", "snapshotDate", "sourceId", "updatedAt", "volatility") SELECT "averageDailyDollarVolume", "createdAt", "floatAdjustedMarketCap", "floatPercent", "id", "importDate", "indexId", "limitationNote", "marketCap", "securityId", "snapshotDate", "sourceId", "updatedAt", "volatility" FROM "MarketDataSnapshot";
DROP TABLE "MarketDataSnapshot";
ALTER TABLE "new_MarketDataSnapshot" RENAME TO "MarketDataSnapshot";
CREATE UNIQUE INDEX "MarketDataSnapshot_snapshotKey_key" ON "MarketDataSnapshot"("snapshotKey");
CREATE INDEX "MarketDataSnapshot_snapshotKey_idx" ON "MarketDataSnapshot"("snapshotKey");
CREATE INDEX "MarketDataSnapshot_securityId_idx" ON "MarketDataSnapshot"("securityId");
CREATE INDEX "MarketDataSnapshot_indexId_idx" ON "MarketDataSnapshot"("indexId");
CREATE INDEX "MarketDataSnapshot_sourceId_idx" ON "MarketDataSnapshot"("sourceId");
CREATE INDEX "MarketDataSnapshot_snapshotDate_idx" ON "MarketDataSnapshot"("snapshotDate");
CREATE UNIQUE INDEX "MarketDataSnapshot_securityId_sourceId_snapshotDate_key" ON "MarketDataSnapshot"("securityId", "sourceId", "snapshotDate");
CREATE UNIQUE INDEX "MarketDataSnapshot_indexId_sourceId_snapshotDate_key" ON "MarketDataSnapshot"("indexId", "sourceId", "snapshotDate");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
