-- AlterTable
ALTER TABLE "products" ADD COLUMN     "attributes" JSONB,
ADD COLUMN     "categories" JSONB,
ADD COLUMN     "images" JSONB,
ADD COLUMN     "onSale" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rawData" JSONB,
ADD COLUMN     "regularPrice" TEXT,
ADD COLUMN     "salePrice" TEXT,
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "sku" TEXT,
ADD COLUMN     "stock" INTEGER,
ADD COLUMN     "stockStatus" TEXT,
ADD COLUMN     "tags" JSONB,
ADD COLUMN     "variations" JSONB;

-- CreateIndex
CREATE INDEX "products_sku_idx" ON "products"("sku");
