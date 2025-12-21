'use server';

import { prisma } from '@/lib/database/prisma-client';
import { getCurrentUserId } from '@/lib/auth/middleware';

export interface SaveCredentialsResult {
    success: boolean;
    error?: string;
}

/**
 * Save or update WooCommerce credentials for the current user
 */
export async function saveWooCommerceCredentials(
    consumerKey: string,
    consumerSecret: string,
    storeUrl: string
): Promise<SaveCredentialsResult> {
    try {
        const userId = await getCurrentUserId();

        await prisma.userCredentials.upsert({
            where: { userId },
            create: {
                userId,
                wooCommerceConsumerKey: consumerKey,
                wooCommerceConsumerSecret: consumerSecret,
                wooCommerceStoreUrl: storeUrl,
            },
            update: {
                wooCommerceConsumerKey: consumerKey,
                wooCommerceConsumerSecret: consumerSecret,
                wooCommerceStoreUrl: storeUrl,
            },
        });

        return { success: true };
    } catch (error: any) {
        console.error('Error saving WooCommerce credentials:', error);
        return { success: false, error: 'Error al guardar las credenciales' };
    }
}

/**
 * Save or update Shopify credentials for the current user
 */
export async function saveShopifyCredentials(
    accessToken: string,
    shopDomain: string
): Promise<SaveCredentialsResult> {
    try {
        const userId = await getCurrentUserId();

        await prisma.userCredentials.upsert({
            where: { userId },
            create: {
                userId,
                shopifyAccessToken: accessToken,
                shopifyShopDomain: shopDomain,
            },
            update: {
                shopifyAccessToken: accessToken,
                shopifyShopDomain: shopDomain,
            },
        });

        return { success: true };
    } catch (error: any) {
        console.error('Error saving Shopify credentials:', error);
        return { success: false, error: 'Error al guardar las credenciales' };
    }
}

/**
 * Get credentials for the current user
 */
export async function getCredentials() {
    try {
        const userId = await getCurrentUserId();

        const credentials = await prisma.userCredentials.findUnique({
            where: { userId },
            select: {
                wooCommerceConsumerKey: true,
                wooCommerceConsumerSecret: true,
                wooCommerceStoreUrl: true,
                shopifyAccessToken: true,
                shopifyShopDomain: true,
            },
        });

        return credentials;
    } catch (error: any) {
        console.error('Error getting credentials:', error);
        return null;
    }
}

/**
 * Delete credentials for the current user
 */
export async function deleteCredentials(): Promise<SaveCredentialsResult> {
    try {
        const userId = await getCurrentUserId();

        await prisma.userCredentials.delete({
            where: { userId },
        });

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting credentials:', error);
        return { success: false, error: 'Error al eliminar las credenciales' };
    }
}

/**
 * Delete only Shopify credentials for the current user
 */
export async function deleteShopifyCredentials(): Promise<SaveCredentialsResult> {
    try {
        const userId = await getCurrentUserId();

        const existing = await prisma.userCredentials.findUnique({
            where: { userId },
            select: { id: true },
        });

        if (!existing) {
            return { success: true };
        }

        await prisma.userCredentials.update({
            where: { userId },
            data: {
                shopifyAccessToken: null,
                shopifyShopDomain: null,
            },
        });

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting Shopify credentials:', error);
        return { success: false, error: 'Error al eliminar las credenciales de Shopify' };
    }
}
