-- CreateTable
CREATE TABLE "scrape_sessions" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "totalFound" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'success',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scrape_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "price" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "image" TEXT,
    "productUrl" TEXT NOT NULL,
    "description" TEXT,
    "platform" TEXT NOT NULL,
    "scrapeSessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scrape_sessions_platform_idx" ON "scrape_sessions"("platform");

-- CreateIndex
CREATE INDEX "scrape_sessions_createdAt_idx" ON "scrape_sessions"("createdAt");

-- CreateIndex
CREATE INDEX "products_externalId_idx" ON "products"("externalId");

-- CreateIndex
CREATE INDEX "products_platform_idx" ON "products"("platform");

-- CreateIndex
CREATE INDEX "products_scrapeSessionId_idx" ON "products"("scrapeSessionId");

-- CreateIndex
CREATE INDEX "products_createdAt_idx" ON "products"("createdAt");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_scrapeSessionId_fkey" FOREIGN KEY ("scrapeSessionId") REFERENCES "scrape_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
