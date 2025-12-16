import { PrismaClient } from '@prisma/client';

// Singleton Pattern: Una sola instancia de PrismaClient
// Evita crear múltiples conexiones en desarrollo (hot reload)

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

// Función helper para desconectar (útil en tests)
export async function disconnectPrisma() {
  await prisma.$disconnect();
}
