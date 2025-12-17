-- CreateTable
CREATE TABLE "catalog_jobs" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "fileUrl" TEXT,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "catalog_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "catalog_jobs_userId_idx" ON "catalog_jobs"("userId");

-- CreateIndex
CREATE INDEX "catalog_jobs_status_idx" ON "catalog_jobs"("status");

-- AddForeignKey
ALTER TABLE "catalog_jobs" ADD CONSTRAINT "catalog_jobs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
