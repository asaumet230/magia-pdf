import { prisma } from '../database/prisma-client';
import { Product as PrismaProduct, ScrapeSession, Prisma } from '@prisma/client';
import { Product, ScrapeResult, PlatformType } from '@/interfaces/product';

// Repository Pattern: Abstrae la lógica de acceso a datos
// Single Responsibility: Solo maneja operaciones de base de datos

export interface CreateSessionData {
  url: string;
  platform: PlatformType;
  totalFound: number;
  status: 'success' | 'error';
  errorMessage?: string;
}

export interface CreateProductData {
  externalId: string;
  title: string;
  price: string;
  currency: string;

  // Imagen principal
  image?: string;

  // Información extendida
  images?: any; // JSON
  productUrl: string;
  description?: string;
  shortDescription?: string;

  // Información de producto
  sku?: string;
  stock?: number | null;
  stockStatus?: string;

  // Categorización
  categories?: any; // JSON
  tags?: any; // JSON

  // Variaciones y atributos
  variations?: any; // JSON
  attributes?: any; // JSON

  // Precios adicionales
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;

  // Metadata
  platform: PlatformType;
  rawData?: any; // JSON
}

export class ProductRepository {
  // Crear una sesión de scraping
  async createSession(data: CreateSessionData, userId: string): Promise<ScrapeSession> {
    return prisma.scrapeSession.create({
      data: {
        url: data.url,
        platform: data.platform,
        totalFound: data.totalFound,
        status: data.status,
        errorMessage: data.errorMessage,
        user: {
          connect: { id: userId },
        },
      },
    });
  }

  // Guardar múltiples productos de una sesión
  async saveProducts(sessionId: string, products: CreateProductData[]): Promise<number> {
    const result = await prisma.product.createMany({
      data: products.map((product) => ({
        ...product,
        scrapeSessionId: sessionId,
      })),
      skipDuplicates: true,
    });

    return result.count;
  }

  // Obtener todas las sesiones de scraping (con paginación)
  async getAllSessions(page: number = 1, limit: number = 10, userId?: string) {
    const skip = (page - 1) * limit;
    const where: Prisma.ScrapeSessionWhereInput = userId ? { userId } : {};

    const [sessions, total] = await Promise.all([
      prisma.scrapeSession.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { products: true },
          },
        },
      }),
      prisma.scrapeSession.count({ where }),
    ]);

    return {
      sessions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Obtener productos de una sesión específica (verificando pertenencia al usuario)
  async getProductsBySession(sessionId: string, page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    // Si hay userId, verificar que la sesión pertenece al usuario
    let where: Prisma.ProductWhereInput = { scrapeSessionId: sessionId };

    if (userId) {
      // Filtrar por productos cuya sesión pertenezca al usuario
      where = {
        scrapeSessionId: sessionId,
        scrapeSession: {
          userId,
        },
      };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Buscar productos por plataforma
  async getProductsByPlatform(platform: PlatformType, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { platform },
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({
        where: { platform },
      }),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Buscar productos por título (solo del usuario)
  async searchProducts(query: string, page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    let where: Prisma.ProductWhereInput = {
      title: { contains: query, mode: 'insensitive' },
    };

    if (userId) {
      where = {
        title: { contains: query, mode: 'insensitive' },
        scrapeSession: {
          userId,
        },
      };
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Obtener estadísticas generales (del usuario)
  async getStats(userId?: string) {
    const sessionWhere: Prisma.ScrapeSessionWhereInput = userId ? { userId } : {};
    const productWhere: Prisma.ProductWhereInput = userId
      ? { scrapeSession: { userId } }
      : {};

    const [totalSessions, totalProducts, platformCounts] = await Promise.all([
      prisma.scrapeSession.count({ where: sessionWhere }),
      prisma.product.count({ where: productWhere }),
      prisma.product.groupBy({
        by: ['platform'],
        where: productWhere,
        _count: {
          _all: true,
        },
      }),
    ]);

    return {
      totalSessions,
      totalProducts,
      byPlatform: platformCounts.reduce((acc, curr) => {
        acc[curr.platform] = curr._count._all;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  // Eliminar una sesión y todos sus productos (cascade)
  async deleteSession(sessionId: string, userId?: string): Promise<void> {
    const where: Prisma.ScrapeSessionWhereUniqueInput = userId
      ? { id: sessionId, userId }
      : { id: sessionId };

    await prisma.scrapeSession.delete({ where });
  }
}
