'use server';

import { prisma } from '@/app/lib/database/prisma-client';
import { getCurrentUserId } from '@/app/lib/auth/middleware';

export interface CatalogProduct {
    id: string;
    title: string;
    price: string;
    currency: string;
    image: string | null;
    description: string | null;
    shortDescription: string | null;
    platform: string;
}

export interface CatalogData {
    products: CatalogProduct[];
    storeName: string;
    userEmail: string;
    userName: string;
    totalProducts: number;
}

/**
 * Get all products from the current user for catalog generation
 */
export async function getProductsForCatalog(): Promise<CatalogData | null> {
    try {
        const userId = await getCurrentUserId();

        // Get user info
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                name: true,
                email: true,
            },
        });

        if (!user) {
            return null;
        }

        // Get all products from user's scraping sessions
        const products = await prisma.product.findMany({
            where: {
                scrapeSession: {
                    userId,
                },
            },
            select: {
                id: true,
                title: true,
                price: true,
                currency: true,
                image: true,
                description: true,
                shortDescription: true,
                platform: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return {
            products: products.map((p) => ({
                id: p.id,
                title: p.title,
                price: p.price,
                currency: p.currency,
                image: p.image,
                description: p.description,
                shortDescription: p.shortDescription,
                platform: p.platform,
            })),
            storeName: user.name || 'Mi Tienda',
            userEmail: user.email,
            userName: user.name,
            totalProducts: products.length,
        };
    } catch (error) {
        console.error('[Catalog] Error fetching products:', error);
        return null;
    }
}
