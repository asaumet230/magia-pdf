/*
  Warnings:

  - You are about to drop the column `scrapeSessionId` on the `products` table. All the data in the column will be lost.
  - You are about to drop the `scrape_sessions` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `catalogId` to the `products` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_scrapeSessionId_fkey";

-- DropForeignKey
ALTER TABLE "scrape_sessions" DROP CONSTRAINT "scrape_sessions_userId_fkey";

-- DropIndex
DROP INDEX "products_scrapeSessionId_idx";

-- AlterTable
ALTER TABLE "products" DROP COLUMN "scrapeSessionId",
ADD COLUMN     "catalogId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "catalogs" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- DropTable
DROP TABLE "scrape_sessions";

-- CreateTable
CREATE TABLE "catalogs" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "totalFound" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'success',
    "errorMessage" TEXT,
    "catalogName" TEXT NOT NULL DEFAULT 'Mi Catálogo',
    "catalogSlug" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastSyncAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalCategories" INTEGER NOT NULL DEFAULT 0,
    "totalImages" INTEGER NOT NULL DEFAULT 0,
    "totalValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "catalogs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "catalogs_platform_idx" ON "catalogs"("platform");

-- CreateIndex
CREATE INDEX "catalogs_createdAt_idx" ON "catalogs"("createdAt");

-- CreateIndex
CREATE INDEX "catalogs_userId_idx" ON "catalogs"("userId");

-- CreateIndex
CREATE INDEX "catalogs_userId_isActive_idx" ON "catalogs"("userId", "isActive");

-- CreateIndex
CREATE INDEX "products_catalogId_idx" ON "products"("catalogId");

-- AddForeignKey
ALTER TABLE "catalogs" ADD CONSTRAINT "catalogs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_catalogId_fkey" FOREIGN KEY ("catalogId") REFERENCES "catalogs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
