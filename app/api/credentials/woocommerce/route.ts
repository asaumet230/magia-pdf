import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/database/prisma-client';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { credentials: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // Get WooCommerce catalog stats if connected
    let stats = null;
    if (user.credentials?.wooCommerceStoreUrl) {
      const woocommerceCatalogs = await prisma.scrapeSession.findMany({
        where: {
          userId: user.id,
          platform: 'woocommerce',
          isActive: true,
        },
        orderBy: { lastSyncAt: 'desc' },
        take: 1,
      });

      if (woocommerceCatalogs.length > 0) {
        const catalog = woocommerceCatalogs[0];
        stats = {
          totalProducts: catalog.totalFound,
          lastSync: catalog.lastSyncAt,
        };
      }
    }

    return NextResponse.json({
      credentials: user.credentials
        ? {
            storeUrl: user.credentials.wooCommerceStoreUrl,
            consumerKey: user.credentials.wooCommerceConsumerKey,
            consumerSecret: user.credentials.wooCommerceConsumerSecret,
          }
        : null,
      stats,
    });
  } catch (error) {
    console.error('Error getting WooCommerce credentials:', error);
    return NextResponse.json(
      { error: 'Error al obtener credenciales' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { credentials: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    // Update credentials to remove WooCommerce data
    if (user.credentials) {
      await prisma.userCredentials.update({
        where: { userId: user.id },
        data: {
          wooCommerceStoreUrl: null,
          wooCommerceConsumerKey: null,
          wooCommerceConsumerSecret: null,
        },
      });
    }

    // Optionally archive WooCommerce catalogs
    await prisma.scrapeSession.updateMany({
      where: {
        userId: user.id,
        platform: 'woocommerce',
      },
      data: {
        isActive: false,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting WooCommerce credentials:', error);
    return NextResponse.json(
      { error: 'Error al desconectar tienda' },
      { status: 500 }
    );
  }
}
