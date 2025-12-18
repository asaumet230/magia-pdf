import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/database/prisma-client';
import { WooCommerceApiScraper } from '@/lib/scrapers/woocommerce-api-scraper';
import { ProductRepository } from '@/lib/repositories/product-repository';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    const body = await request.json();
    const { storeUrl, consumerKey, consumerSecret } = body;

    // Validate inputs
    if (!storeUrl || !consumerKey || !consumerSecret) {
      return NextResponse.json(
        { error: 'Todos los campos son requeridos' },
        { status: 400 }
      );
    }

    // Normalize store URL
    let normalizedUrl = storeUrl.trim();
    if (!normalizedUrl.startsWith('http')) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    // Step 1: Test connection and scrape products
    const scraper = new WooCommerceApiScraper({
      consumerKey,
      consumerSecret,
    });

    console.log('[WooCommerce Sync] Testing connection...');
    const canHandle = await scraper.canHandle(normalizedUrl);

    if (!canHandle) {
      return NextResponse.json(
        {
          success: false,
          error: 'No se pudo conectar con WooCommerce. Verifica tus credenciales y que la API esté habilitada.',
        },
        { status: 400 }
      );
    }

    console.log('[WooCommerce Sync] Connection successful, fetching products...');
    const scrapeResult = await scraper.scrape(normalizedUrl);

    if (!scrapeResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: scrapeResult.error || 'Error al obtener productos de WooCommerce',
        },
        { status: 400 }
      );
    }

    // Step 2: Save or update credentials
    const existingCredentials = await prisma.userCredentials.findUnique({
      where: { userId: user.id },
    });

    if (existingCredentials) {
      await prisma.userCredentials.update({
        where: { userId: user.id },
        data: {
          wooCommerceStoreUrl: normalizedUrl,
          wooCommerceConsumerKey: consumerKey,
          wooCommerceConsumerSecret: consumerSecret,
        },
      });
    } else {
      await prisma.userCredentials.create({
        data: {
          userId: user.id,
          wooCommerceStoreUrl: normalizedUrl,
          wooCommerceConsumerKey: consumerKey,
          wooCommerceConsumerSecret: consumerSecret,
        },
      });
    }

    console.log('[WooCommerce Sync] Credentials saved');

    // Step 3: Calculate statistics
    const totalImages = scrapeResult.products.filter((p) => p.image).length;
    const categoriesSet = new Set<string>();
    let totalValue = 0;

    scrapeResult.products.forEach((product) => {
      // Count unique categories
      if (product.categories && Array.isArray(product.categories)) {
        product.categories.forEach((cat: any) => {
          if (cat.name) categoriesSet.add(cat.name);
        });
      }

      // Calculate total value
      const price = parseFloat(product.price) || 0;
      totalValue += price;
    });

    const totalCategories = categoriesSet.size;

    // Step 4: Check if we should update existing session or create new one
    const existingSessions = await prisma.scrapeSession.findMany({
      where: {
        userId: user.id,
        platform: 'woocommerce',
        url: normalizedUrl,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    let sessionId: string;

    if (existingSessions.length > 0) {
      // Update existing session
      const session = existingSessions[0];
      sessionId = session.id;

      console.log('[WooCommerce Sync] Updating existing session:', sessionId);

      // Delete old products
      await prisma.product.deleteMany({
        where: { scrapeSessionId: sessionId },
      });

      // Update session stats
      await prisma.scrapeSession.update({
        where: { id: sessionId },
        data: {
          totalFound: scrapeResult.totalFound,
          totalImages,
          totalCategories,
          totalValue,
          lastSyncAt: new Date(),
          updatedAt: new Date(),
          status: 'success',
          errorMessage: null,
        },
      });
    } else {
      // Create new session
      console.log('[WooCommerce Sync] Creating new session');

      const repository = new ProductRepository();
      const session = await repository.createSession(
        {
          url: normalizedUrl,
          platform: 'woocommerce',
          totalFound: scrapeResult.totalFound,
          status: 'success',
        },
        user.id
      );

      sessionId = session.id;

      // Update with calculated stats
      await prisma.scrapeSession.update({
        where: { id: sessionId },
        data: {
          totalImages,
          totalCategories,
          totalValue,
          catalogName: `Catálogo WooCommerce - ${new Date().toLocaleDateString('es-ES')}`,
        },
      });
    }

    // Step 5: Save products
    if (scrapeResult.products.length > 0) {
      console.log(`[WooCommerce Sync] Saving ${scrapeResult.products.length} products...`);

      const repository = new ProductRepository();
      await repository.saveProducts(
        sessionId,
        scrapeResult.products.map((product) => ({
          externalId: product.id,
          title: product.title,
          price: product.price,
          currency: product.currency || 'USD',
          image: product.image,
          images: product.images,
          productUrl: product.url,
          description: product.description,
          shortDescription: product.shortDescription,
          sku: product.sku,
          stock: product.stock,
          stockStatus: product.stockStatus,
          categories: product.categories,
          tags: product.tags,
          variations: product.variations,
          attributes: product.attributes,
          regularPrice: product.regularPrice,
          salePrice: product.salePrice,
          onSale: product.onSale,
          platform: 'woocommerce',
          rawData: product.rawData,
        }))
      );
    }

    console.log('[WooCommerce Sync] Sync completed successfully');

    return NextResponse.json({
      success: true,
      totalProducts: scrapeResult.totalFound,
      catalogId: sessionId,
    });
  } catch (error: any) {
    console.error('[WooCommerce Sync] Error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Error al sincronizar WooCommerce',
      },
      { status: 500 }
    );
  }
}
