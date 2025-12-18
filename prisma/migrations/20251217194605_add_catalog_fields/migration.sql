-- AlterTable
ALTER TABLE "scrape_sessions" ADD COLUMN     "catalogName" TEXT NOT NULL DEFAULT 'Mi Catálogo',
ADD COLUMN     "catalogSlug" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "lastSyncAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "totalCategories" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalImages" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "scrape_sessions_userId_isActive_idx" ON "scrape_sessions"("userId", "isActive");
