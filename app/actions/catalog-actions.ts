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
/**
 * Get all products for a specific user ID
 */
export async function getProductsForUser(userId: string): Promise<CatalogData | null> {
    try {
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

/**
 * Get all products from the current user for catalog generation
 */
export async function getProductsForCatalog(): Promise<CatalogData | null> {
    const userId = await getCurrentUserId();
    return getProductsForUser(userId);
}

/**
 * Request a new catalog generation job
 */
export async function requestCatalogGeneration() {
    try {
        const userId = await getCurrentUserId();

        // Create job record
        const job = await prisma.catalogJob.create({
            data: {
                userId,
                status: 'PENDING',
            },
        });

        // Trigger processing in background (FIRE AND FORGET)
        // We import dynamically to avoid issues with server actions if possible, 
        // or just rely on the runtime.
        const { processCatalogJob } = await import('@/app/lib/jobs/catalog-generator');

        // No 'await' here to return immediately to the client
        processCatalogJob(job.id).catch(err => console.error('Background generation failed', err));

        return { success: true, jobId: job.id };
    } catch (error) {
        console.error('[Catalog] Error requesting generation:', error);
        throw new Error('No se pudo iniciar la generación del catálogo');
    }
}

/**
 * Get user's catalog jobs
 */
export async function getCatalogJobs() {
    const userId = await getCurrentUserId();
    return prisma.catalogJob.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
    });
}
