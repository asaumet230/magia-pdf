import { prisma } from '../database/prisma-client';
import { Product as PrismaProduct, Catalog, Prisma } from '@prisma/client';
import { Product, PlatformType } from '@/interfaces/product';

// Repository Pattern: Abstrae la lógica de acceso a datos
// Single Responsibility: Solo maneja operaciones de base de datos

export interface CreateCatalogData {
  url: string;
  platform: PlatformType;
  totalFound: number;
  status: 'success' | 'error';
  errorMessage?: string;
  catalogName?: string;
  catalogSlug?: string;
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
  // Crear un catálogo de scraping
  async createCatalog(data: CreateCatalogData, userId: string): Promise<Catalog> {
    return prisma.$transaction(async (tx) => {
      const catalog = await tx.catalog.create({
        data: {
          url: data.url,
          platform: data.platform,
          totalFound: data.totalFound,
          status: data.status,
          errorMessage: data.errorMessage,
          catalogName: data.catalogName,
          catalogSlug: data.catalogSlug,
          user: {
            connect: { id: userId },
          },
        },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          catalogs: {
            push: catalog.id,
          },
        },
      });

      return catalog;
    });
  }

  // Guardar múltiples productos de un catálogo
  async saveProducts(catalogId: string, products: CreateProductData[]): Promise<number> {
    const result = await prisma.product.createMany({
      data: products.map((product) => ({
        ...product,
        catalogId,
      })),
      skipDuplicates: true,
    });

    return result.count;
  }

  // Obtener todos los catálogos (con paginación)
  async getAllCatalogs(page: number = 1, limit: number = 10, userId?: string) {
    const skip = (page - 1) * limit;
    const where: Prisma.CatalogWhereInput = userId ? { userId } : {};

    const [catalogs, total] = await Promise.all([
      prisma.catalog.findMany({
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
      prisma.catalog.count({ where }),
    ]);

    return {
      catalogs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Obtener productos de un catálogo específico (verificando pertenencia al usuario)
  async getProductsByCatalog(catalogId: string, page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    // Si hay userId, verificar que el catálogo pertenece al usuario
    let where: Prisma.ProductWhereInput = { catalogId };

    if (userId) {
      // Filtrar por productos cuyo catálogo pertenezca al usuario
      where = {
        catalogId,
        catalog: {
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
  async searchProducts(query: string, page: number = 1, limit: number = 20, userId?: string) {
    const skip = (page - 1) * limit;

    let where: Prisma.ProductWhereInput = {
      title: { contains: query, mode: 'insensitive' },
    };

    if (userId) {
      where = {
        title: { contains: query, mode: 'insensitive' },
        catalog: {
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
    const catalogWhere: Prisma.CatalogWhereInput = userId ? { userId } : {};
    const productWhere: Prisma.ProductWhereInput = userId
      ? { catalog: { userId } }
      : {};

    const [totalCatalogs, totalProducts, platformCounts] = await Promise.all([
      prisma.catalog.count({ where: catalogWhere }),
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
      totalCatalogs,
      totalProducts,
      byPlatform: platformCounts.reduce((acc, curr) => {
        acc[curr.platform] = curr._count._all;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  // Eliminar un catálogo y todos sus productos (cascade)
  async deleteCatalog(catalogId: string, userId?: string): Promise<void> {
    const where: Prisma.CatalogWhereUniqueInput = userId
      ? { id: catalogId, userId }
      : { id: catalogId };

    await prisma.catalog.delete({ where });
  }
}
