-- CreateTable
CREATE TABLE "indexes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "family" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weightingMethod" TEXT NOT NULL,
    "selectionMechanism" TEXT NOT NULL,
    "mainRisk" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DataSource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "url" TEXT,
    "citationLabel" TEXT NOT NULL,
    "accessType" TEXT NOT NULL,
    "licenseNote" TEXT NOT NULL,
    "reliabilityTier" TEXT NOT NULL,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "IndexMethodologyRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "indexId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "ruleName" TEXT NOT NULL,
    "ruleSummary" TEXT NOT NULL,
    "ruleType" TEXT NOT NULL,
    "confidenceLevel" TEXT NOT NULL,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "IndexMethodologyRule_indexId_fkey" FOREIGN KEY ("indexId") REFERENCES "indexes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "IndexMethodologyRule_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Security" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ticker" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "exchange" TEXT,
    "sector" TEXT,
    "industry" TEXT,
    "cik" TEXT,
    "isFinancial" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HoldingSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "indexId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "proxyInstrumentTicker" TEXT,
    "proxyInstrumentName" TEXT,
    "snapshotDate" DATETIME NOT NULL,
    "importDate" DATETIME NOT NULL,
    "totalWeight" DECIMAL,
    "status" TEXT NOT NULL,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HoldingSnapshot_indexId_fkey" FOREIGN KEY ("indexId") REFERENCES "indexes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "HoldingSnapshot_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Holding" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "snapshotId" TEXT NOT NULL,
    "securityId" TEXT NOT NULL,
    "ticker" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "sector" TEXT,
    "weight" DECIMAL NOT NULL,
    "rank" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Holding_snapshotId_fkey" FOREIGN KEY ("snapshotId") REFERENCES "HoldingSnapshot" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Holding_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PriceSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "securityId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "priceDate" DATETIME NOT NULL,
    "closePrice" DECIMAL NOT NULL,
    "adjustedClosePrice" DECIMAL,
    "volume" BIGINT,
    "averageDollarVolume" DECIMAL,
    "importDate" DATETIME NOT NULL,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PriceSnapshot_securityId_fkey" FOREIGN KEY ("securityId") REFERENCES "Security" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PriceSnapshot_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "DataSource" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MarketDataSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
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

-- CreateTable
CREATE TABLE "ResearchPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "summary" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "tagsJson" TEXT NOT NULL,
    "bodyPath" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "publishedAt" DATETIME
);

-- CreateTable
CREATE TABLE "ModelRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "modelType" TEXT NOT NULL,
    "inputJson" TEXT NOT NULL,
    "outputJson" TEXT NOT NULL,
    "sourceSnapshotId" TEXT,
    "limitationNote" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ModelRun_sourceSnapshotId_fkey" FOREIGN KEY ("sourceSnapshotId") REFERENCES "HoldingSnapshot" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "detailJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "indexes_code_key" ON "indexes"("code");

-- CreateIndex
CREATE INDEX "indexes_family_idx" ON "indexes"("family");

-- CreateIndex
CREATE INDEX "indexes_code_idx" ON "indexes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "DataSource_citationLabel_key" ON "DataSource"("citationLabel");

-- CreateIndex
CREATE INDEX "DataSource_sourceType_idx" ON "DataSource"("sourceType");

-- CreateIndex
CREATE INDEX "DataSource_publisher_idx" ON "DataSource"("publisher");

-- CreateIndex
CREATE INDEX "IndexMethodologyRule_indexId_idx" ON "IndexMethodologyRule"("indexId");

-- CreateIndex
CREATE INDEX "IndexMethodologyRule_sourceId_idx" ON "IndexMethodologyRule"("sourceId");

-- CreateIndex
CREATE INDEX "IndexMethodologyRule_category_idx" ON "IndexMethodologyRule"("category");

-- CreateIndex
CREATE UNIQUE INDEX "IndexMethodologyRule_indexId_sourceId_category_ruleName_key" ON "IndexMethodologyRule"("indexId", "sourceId", "category", "ruleName");

-- CreateIndex
CREATE UNIQUE INDEX "Security_ticker_key" ON "Security"("ticker");

-- CreateIndex
CREATE INDEX "Security_ticker_idx" ON "Security"("ticker");

-- CreateIndex
CREATE INDEX "Security_sector_idx" ON "Security"("sector");

-- CreateIndex
CREATE INDEX "Security_cik_idx" ON "Security"("cik");

-- CreateIndex
CREATE INDEX "HoldingSnapshot_indexId_idx" ON "HoldingSnapshot"("indexId");

-- CreateIndex
CREATE INDEX "HoldingSnapshot_sourceId_idx" ON "HoldingSnapshot"("sourceId");

-- CreateIndex
CREATE INDEX "HoldingSnapshot_snapshotDate_idx" ON "HoldingSnapshot"("snapshotDate");

-- CreateIndex
CREATE INDEX "HoldingSnapshot_status_idx" ON "HoldingSnapshot"("status");

-- CreateIndex
CREATE UNIQUE INDEX "HoldingSnapshot_indexId_sourceId_proxyInstrumentTicker_snapshotDate_key" ON "HoldingSnapshot"("indexId", "sourceId", "proxyInstrumentTicker", "snapshotDate");

-- CreateIndex
CREATE INDEX "Holding_snapshotId_idx" ON "Holding"("snapshotId");

-- CreateIndex
CREATE INDEX "Holding_securityId_idx" ON "Holding"("securityId");

-- CreateIndex
CREATE INDEX "Holding_ticker_idx" ON "Holding"("ticker");

-- CreateIndex
CREATE INDEX "Holding_rank_idx" ON "Holding"("rank");

-- CreateIndex
CREATE UNIQUE INDEX "Holding_snapshotId_securityId_key" ON "Holding"("snapshotId", "securityId");

-- CreateIndex
CREATE INDEX "PriceSnapshot_securityId_idx" ON "PriceSnapshot"("securityId");

-- CreateIndex
CREATE INDEX "PriceSnapshot_sourceId_idx" ON "PriceSnapshot"("sourceId");

-- CreateIndex
CREATE INDEX "PriceSnapshot_priceDate_idx" ON "PriceSnapshot"("priceDate");

-- CreateIndex
CREATE UNIQUE INDEX "PriceSnapshot_securityId_sourceId_priceDate_key" ON "PriceSnapshot"("securityId", "sourceId", "priceDate");

-- CreateIndex
CREATE INDEX "MarketDataSnapshot_securityId_idx" ON "MarketDataSnapshot"("securityId");

-- CreateIndex
CREATE INDEX "MarketDataSnapshot_indexId_idx" ON "MarketDataSnapshot"("indexId");

-- CreateIndex
CREATE INDEX "MarketDataSnapshot_sourceId_idx" ON "MarketDataSnapshot"("sourceId");

-- CreateIndex
CREATE INDEX "MarketDataSnapshot_snapshotDate_idx" ON "MarketDataSnapshot"("snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "MarketDataSnapshot_securityId_sourceId_snapshotDate_key" ON "MarketDataSnapshot"("securityId", "sourceId", "snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "MarketDataSnapshot_indexId_sourceId_snapshotDate_key" ON "MarketDataSnapshot"("indexId", "sourceId", "snapshotDate");

-- CreateIndex
CREATE UNIQUE INDEX "ResearchPost_slug_key" ON "ResearchPost"("slug");

-- CreateIndex
CREATE INDEX "ResearchPost_status_idx" ON "ResearchPost"("status");

-- CreateIndex
CREATE INDEX "ResearchPost_publishedAt_idx" ON "ResearchPost"("publishedAt");

-- CreateIndex
CREATE INDEX "ModelRun_modelType_idx" ON "ModelRun"("modelType");

-- CreateIndex
CREATE INDEX "ModelRun_sourceSnapshotId_idx" ON "ModelRun"("sourceSnapshotId");

-- CreateIndex
CREATE INDEX "ModelRun_createdAt_idx" ON "ModelRun"("createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_action_idx" ON "AdminAuditLog"("action");

-- CreateIndex
CREATE INDEX "AdminAuditLog_entityType_idx" ON "AdminAuditLog"("entityType");

-- CreateIndex
CREATE INDEX "AdminAuditLog_entityId_idx" ON "AdminAuditLog"("entityId");

-- CreateIndex
CREATE INDEX "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");
