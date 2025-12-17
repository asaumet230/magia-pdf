import { prisma } from '@/app/lib/database/prisma-client';
import { getProductsForUser } from '@/app/actions/catalog-actions';
import { renderCatalogToHtml } from '@/app/lib/pdf/pdf-renderer';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

// Configuración de Puppeteer (compartida con la ruta API anterior)
const PUPPETEER_ARGS = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--no-first-run',
    '--no-zygote',
    '--single-process',
    '--disable-gpu',
];

export async function processCatalogJob(jobId: string) {
    console.log(`[Job ${jobId}] Starting processing...`);

    try {
        // 1. Marcar como PROCESSING
        const job = await prisma.catalogJob.update({
            where: { id: jobId },
            data: { status: 'PROCESSING' },
        });

        // 2. Obtener datos
        const data = await getProductsForUser(job.userId);
        if (!data || data.products.length === 0) {
            throw new Error('No se encontraron productos para este usuario');
        }

        // 3. Renderizar HTML (SSR)
        // Nota: Necesitamos una URL base para las imágenes. En producción sería la URL real domain.
        // En local o Railway, intentamos inferir o usar variable de entorno.
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // Usar el renderer aislado para evitar errores de importación en Server Actions
        const fullHtml = await renderCatalogToHtml(data, baseUrl);

        // 4. Generar PDF con Puppeteer
        console.log(`[Job ${jobId}] HTML generated, launching browser...`);

        // Detectar ejecutable de Chrome (igual que en route.ts)
        const isDev = process.env.NODE_ENV === 'development';
        const launchOptions: any = {
            headless: true,
            args: PUPPETEER_ARGS,
        };

        if (isDev) {
            const chromePaths = [
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                '/Applications/Chromium.app/Contents/MacOS/Chromium',
            ];
            const fs = require('fs');
            for (const p of chromePaths) {
                if (fs.existsSync(p)) {
                    launchOptions.executablePath = p;
                    break;
                }
            }
        } else {
            launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium-browser';
        }

        const browser = await puppeteer.launch(launchOptions);
        const page = await browser.newPage();

        await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
        await page.setContent(fullHtml, { waitUntil: 'networkidle0', timeout: 60000 }); // 60s timeout para carga de imágenes

        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
        });

        await browser.close();

        // 5. Guardar Archivo
        const fileName = `catalogo-${job.id}.pdf`;
        const publicDir = path.join(process.cwd(), 'public', 'downloads');

        // Asegurar directorio
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }

        const filePath = path.join(publicDir, fileName);
        fs.writeFileSync(filePath, pdfBuffer);

        // 6. Actualizar Job
        const fileUrl = `/downloads/${fileName}`;
        await prisma.catalogJob.update({
            where: { id: jobId },
            data: {
                status: 'COMPLETED',
                fileUrl: fileUrl,
            },
        });

        console.log(`[Job ${jobId}] Completed successfully. URL: ${fileUrl}`);

    } catch (error: any) {
        console.error(`[Job ${jobId}] Failed:`, error);
        await prisma.catalogJob.update({
            where: { id: jobId },
            data: {
                status: 'FAILED',
                error: error.message || 'Error desconocido',
            },
        });
    }
}
