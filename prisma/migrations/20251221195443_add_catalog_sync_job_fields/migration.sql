-- AlterTable
ALTER TABLE "catalog_jobs" ADD COLUMN     "catalogId" TEXT,
ADD COLUMN     "jobType" TEXT NOT NULL DEFAULT 'PDF',
ADD COLUMN     "platform" TEXT,
ADD COLUMN     "progress" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "sourceUrl" TEXT;
