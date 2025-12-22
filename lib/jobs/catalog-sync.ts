import { prisma } from '@/lib/database/prisma-client';
import { runCatalogSync } from '@/lib/services/catalog-sync-service';

export async function processCatalogSync(jobId: string) {
  console.log(`[Sync Job ${jobId}] Starting catalog sync...`);

  try {
    const job = await prisma.catalogJob.update({
      where: { id: jobId },
      data: { status: 'PROCESSING', progress: 10 },
      select: { userId: true, sourceUrl: true, requestedCatalogName: true },
    });

    if (!job.sourceUrl) {
      throw new Error('No se encontro la URL de la tienda');
    }

    await prisma.catalogJob.update({
      where: { id: jobId },
      data: { progress: 35 },
    });

    const result = await runCatalogSync(job.userId, {
      url: job.sourceUrl,
      catalogName: job.requestedCatalogName || undefined,
    });

    if (!result.success || !result.catalogId) {
      throw new Error(result.error || 'No se pudo sincronizar el catalogo');
    }

    await prisma.catalogJob.update({
      where: { id: jobId },
      data: { progress: 90 },
    });

    await prisma.catalogJob.update({
      where: { id: jobId },
      data: {
        status: 'COMPLETED',
        progress: 100,
        catalogId: result.catalogId,
      },
    });

    console.log(`[Sync Job ${jobId}] Completed successfully.`);
  } catch (error: any) {
    console.error(`[Sync Job ${jobId}] Failed:`, error);
    await prisma.catalogJob.update({
      where: { id: jobId },
      data: {
        status: 'FAILED',
        progress: 100,
        error: error.message || 'Error desconocido',
      },
    });
  }
}
