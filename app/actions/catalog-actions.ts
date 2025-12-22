'use server';

import { prisma } from '@/lib/database/prisma-client';
import { getCurrentUserId } from '@/lib/auth/middleware';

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
    catalogId?: string;
    catalogName?: string;
}

export async function getProductsForUser(userId: string): Promise<CatalogData | null> {
    try {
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

        const products = await prisma.product.findMany({
            where: {
                catalog: {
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

export async function getProductsForCatalog(): Promise<CatalogData | null> {
    const userId = await getCurrentUserId();
    return getProductsForUser(userId);
}

export async function getCatalogById(catalogId: string): Promise<CatalogData | null> {
    try {
        const userId = await getCurrentUserId();
        const catalog = await prisma.catalog.findFirst({
            where: {
                id: catalogId,
                userId,
            },
            select: {
                id: true,
                catalogName: true,
                products: {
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
                },
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        if (!catalog) {
            return null;
        }

        return {
            products: catalog.products.map((p) => ({
                id: p.id,
                title: p.title,
                price: p.price,
                currency: p.currency,
                image: p.image,
                description: p.description,
                shortDescription: p.shortDescription,
                platform: p.platform,
            })),
            storeName: catalog.user.name || 'Mi Tienda',
            userEmail: catalog.user.email,
            userName: catalog.user.name,
            totalProducts: catalog.products.length,
            catalogId: catalog.id,
            catalogName: catalog.catalogName,
        };
    } catch (error) {
        console.error('[Catalog] Error fetching catalog by id:', error);
        return null;
    }
}

export async function requestCatalogGeneration() {
    try {
        const userId = await getCurrentUserId();

        const job = await prisma.catalogJob.create({
            data: {
                userId,
                status: 'PENDING',
                jobType: 'PDF',
                progress: 0,
            },
        });

        const { processCatalogJob } = await import('@/lib/jobs/catalog-generator');

        processCatalogJob(job.id).catch(err => console.error('Background generation failed', err));

        return { success: true, jobId: job.id };
    } catch (error) {
        console.error('[Catalog] Error requesting generation:', error);
        throw new Error('No se pudo iniciar la generación del catálogo');
    }
}

export async function getCatalogJobs() {
    const userId = await getCurrentUserId();
    return prisma.catalogJob.findMany({
        where: { userId, jobType: 'PDF' },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getLatestCatalogByPlatform(
    platform: 'shopify' | 'woocommerce'
): Promise<{
    catalogId: string;
    catalogName: string;
    url: string;
    totalFound: number;
    totalImages: number;
    totalCategories: number;
    totalInStock: number;
    totalValue: number;
    lastSyncAt: Date | null;
} | null> {
    try {
        const userId = await getCurrentUserId();
        const catalog = await prisma.catalog.findFirst({
            where: {
                userId,
                platform,
                isActive: true,
            },
            orderBy: {
                lastSyncAt: 'desc',
            },
            select: {
                id: true,
                totalFound: true,
                lastSyncAt: true,
                catalogName: true,
                url: true,
            },
        });

        if (!catalog) {
            return null;
        }

        const products = await prisma.product.findMany({
            where: { catalogId: catalog.id },
            select: {
                price: true,
                image: true,
                stock: true,
                stockStatus: true,
                categories: true,
            },
        });

        const totalImages = products.filter((product) => Boolean(product.image)).length;
        const totalInStock = products.filter(
            (product) => product.stockStatus === 'in_stock' || (product.stock ?? 0) > 0
        ).length;
        const totalValue = products.reduce((sum, product) => {
            const value = parseFloat(product.price || '0');
            return sum + (Number.isNaN(value) ? 0 : value);
        }, 0);
        const categorySet = new Set<string>();
        for (const product of products) {
            const categories = product.categories as Array<{ name?: string }> | null;
            if (Array.isArray(categories)) {
                categories.forEach((category) => {
                    if (category?.name) categorySet.add(category.name);
                });
            }
        }

        return {
            catalogId: catalog.id,
            totalFound: catalog.totalFound,
            lastSyncAt: catalog.lastSyncAt,
            catalogName: catalog.catalogName,
            url: catalog.url,
            totalImages,
            totalCategories: categorySet.size,
            totalInStock,
            totalValue,
        };
    } catch (error) {
        console.error('[Catalog] Error fetching latest catalog by platform:', error);
        return null;
    }
}
