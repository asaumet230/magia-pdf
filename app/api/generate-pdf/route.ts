import { NextRequest, NextResponse } from 'next/server';
import puppeteer from 'puppeteer';
import { verifyToken } from '@/app/lib/auth/jwt';

// Configuración específica para Railway
const PUPPETEER_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage', // Evita problemas de memoria compartida
  '--disable-accelerated-2d-canvas',
  '--no-first-run',
  '--no-zygote',
  '--single-process', // Importante para Railway
  '--disable-gpu',
];

// Timeout de 25 segundos (Railway tiene timeout de 30s)
const PDF_TIMEOUT = 25000;

export async function POST(request: NextRequest) {
  let browser = null;

  try {
    // 1. AUTENTICACIÓN
    const token = request.cookies.get('session')?.value;
    const session = token ? await verifyToken(token) : null;

    if (!session) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      );
    }

    // 2. PARSEAR BODY
    const body = await request.json();
    const { html, css, fileName } = body;

    if (!html || typeof html !== 'string') {
      return NextResponse.json(
        { error: 'HTML no proporcionado o inválido' },
        { status: 400 }
      );
    }

    console.log('[PDF] Received HTML length:', html.length);
    console.log('[PDF] Received CSS length:', css?.length || 0);

    if (html.length > 5_000_000) { // 5MB limit
      return NextResponse.json(
        { error: 'HTML demasiado grande. Intenta con menos productos.' },
        { status: 413 }
      );
    }

    // 3. INICIAR PUPPETEER
    // En desarrollo: usa Chrome del sistema si está disponible
    // En producción (Railway): usa Chromium instalado por nixpacks
    const isDev = process.env.NODE_ENV === 'development';

    const launchOptions: any = {
      headless: true,
      args: PUPPETEER_ARGS,
      timeout: 10000,
    };

    // En desarrollo, intenta usar Chrome del sistema
    if (isDev) {
      // Rutas comunes de Chrome en macOS
      const chromePaths = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        process.env.CHROME_PATH, // Variable de entorno personalizada
      ].filter(Boolean);

      // Busca Chrome instalado
      const fs = require('fs');
      for (const path of chromePaths) {
        if (path && fs.existsSync(path)) {
          launchOptions.executablePath = path;
          console.log('[PDF] Using Chrome at:', path);
          break;
        }
      }
    } else {
      // En Railway, usa el Chromium instalado por nixpacks
      launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium-browser';
    }

    browser = await puppeteer.launch(launchOptions);

    const page = await browser.newPage();

    // 4. CONFIGURAR VIEWPORT (A4)
    await page.setViewport({
      width: 794,  // 210mm en píxeles (96 DPI)
      height: 1123, // 297mm en píxeles
      deviceScaleFactor: 2, // Alta calidad
    });

    // 5. INYECTAR CSS GLOBALS (incluye oklch)
    const globalCSS = `
      :root {
        --radius: 0.625rem;
        --background: oklch(1 0 0);
        --foreground: oklch(0.145 0 0);
        --card: oklch(1 0 0);
        --card-foreground: oklch(0.145 0 0);
        --popover: oklch(1 0 0);
        --popover-foreground: oklch(0.145 0 0);
        --primary: oklch(0.205 0 0);
        --primary-foreground: oklch(0.985 0 0);
        --secondary: oklch(0.97 0 0);
        --secondary-foreground: oklch(0.205 0 0);
        --muted: oklch(0.97 0 0);
        --muted-foreground: oklch(0.556 0 0);
        --accent: oklch(0.97 0 0);
        --accent-foreground: oklch(0.205 0 0);
        --destructive: oklch(0.577 0.245 27.325);
        --border: oklch(0.922 0 0);
        --input: oklch(0.922 0 0);
        --ring: oklch(0.708 0 0);
      }

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 0;
      }

      .catalog-page {
        page-break-after: always;
        page-break-inside: avoid;
        width: 210mm;
        height: 297mm;
        overflow: hidden;
      }

      @page {
        size: A4;
        margin: 0;
      }
    `;

    // 6. CONSTRUIR HTML COMPLETO
    const fullHTML = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>${globalCSS}</style>
      </head>
      <body>
        ${html}
      </body>
      </html>
    `;

    // 7. CARGAR CONTENIDO
    await page.setContent(fullHTML, {
      waitUntil: 'domcontentloaded', // Menos estricto que networkidle0
      timeout: PDF_TIMEOUT,
    });

    // 8. ESPERAR IMÁGENES CON TIMEOUT
    console.log('[PDF] Waiting for images to load...');

    try {
      await page.evaluate(() => {
        return Promise.race([
          // Esperar a que todas las imágenes carguen
          Promise.all(
            Array.from(document.images).map(img => {
              if (img.complete) return Promise.resolve();
              return new Promise(resolve => {
                img.onload = () => {
                  console.log('Image loaded:', img.src);
                  resolve(null);
                };
                img.onerror = () => {
                  console.error('Image failed to load:', img.src);
                  resolve(null); // Continuar aunque falle
                };
                // Timeout individual por imagen (5 segundos)
                setTimeout(() => {
                  console.warn('Image timeout:', img.src);
                  resolve(null);
                }, 5000);
              });
            })
          ),
          // Timeout global de 10 segundos
          new Promise(resolve => setTimeout(resolve, 10000))
        ]);
      });
      console.log('[PDF] Images loaded');
    } catch (error) {
      console.warn('[PDF] Some images may not have loaded:', error);
    }

    // Espera adicional para renderizado
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 9. GENERAR PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: false,
      margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
      timeout: PDF_TIMEOUT,
    });

    // 10. CERRAR BROWSER
    await browser.close();
    browser = null;

    // 11. RETORNAR PDF
    const safeFileName = (fileName || 'catalogo').replace(/[^a-zA-Z0-9-_]/g, '-');

    return new NextResponse(pdfBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-store, max-age=0',
      },
    });

  } catch (error) {
    console.error('[PDF Generation] Error:', error);

    // Cerrar browser si quedó abierto
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('[PDF Generation] Error closing browser:', closeError);
      }
    }

    // Manejo específico de errores
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        return NextResponse.json(
          {
            error: 'Timeout generando PDF. El catálogo es muy grande, intenta con menos productos.'
          },
          { status: 504 }
        );
      }

      if (error.message.includes('memory')) {
        return NextResponse.json(
          {
            error: 'Error de memoria. Intenta con menos productos o imágenes más pequeñas.'
          },
          { status: 507 }
        );
      }
    }

    return NextResponse.json(
      {
        error: 'Error generando PDF',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      },
      { status: 500 }
    );
  }
}

// Configuración de runtime para Railway
export const runtime = 'nodejs';
export const maxDuration = 30; // Máximo permitido por Railway
