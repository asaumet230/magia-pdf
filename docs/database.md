# 🗄️ Integración con PostgreSQL + Prisma

La aplicación ahora guarda automáticamente todos los productos scrapeados en una base de datos PostgreSQL usando Prisma ORM.

---

## 📊 Estructura de la Base de Datos

### Tablas creadas:

#### **1. `scrape_sessions`** (Sesiones de scraping)
```sql
- id: String (CUID)
- url: String (URL scrapeada)
- platform: String (shopify/woocommerce)
- totalFound: Integer (total de productos encontrados)
- status: String (success/error)
- errorMessage: String? (mensaje de error si falla)
- createdAt: DateTime
```

#### **2. `products`** (Productos scrapeados)
```sql
- id: String (CUID)
- externalId: String (ID del producto en la tienda)
- title: String (nombre del producto)
- price: String (precio)
- currency: String (USD, EUR, etc.)
- image: String? (URL de la imagen)
- productUrl: String (URL del producto)
- description: Text? (descripción)
- platform: String (shopify/woocommerce)
- scrapeSessionId: String (FK a scrape_sessions)
- createdAt: DateTime
- updatedAt: DateTime
```

### Relaciones:
- Una **ScrapeSession** tiene muchos **Products**
- Un **Product** pertenece a una **ScrapeSession**
- **Cascade Delete**: Al eliminar una sesión, se eliminan todos sus productos

---

## ⚙️ Configuración

### Credenciales de PostgreSQL:
Ubicadas en `/Users/.../magia-pdf-v2/.env`:

```env
DATABASE_URL="postgresql://magiapdf:magiapdf_secret_2024@localhost:5432/scraper_db?schema=public"
```

**Componentes:**
- Usuario: `magiapdf`
- Contraseña: `magiapdf_secret_2024`
- Host: `localhost`
- Puerto: `5432`
- Base de datos: `scraper_db`

---

## 🏗️ Arquitectura (SOLID + Clean Code)

```
┌─────────────────────────────────────────┐
│     Server Action (sync-catalog)        │
│  - Punto de entrada desde el cliente   │
└────────────┬────────────────────────────┘
             │
             ├─► CatalogScrapeOrchestrator
             │   └─► Ejecuta el scraping
             │
             └─► ProductPersistenceService
                 └─► Guarda en DB (background)
                     └─► ProductRepository
                         └─► Prisma Client
                             └─► PostgreSQL
```

### Componentes:

**1. `prisma-client.ts`** (Singleton Pattern)
```typescript
// Una sola instancia de Prisma
export const prisma = global.prisma || new PrismaClient();
```

**2. `ProductRepository`** (Repository Pattern)
```typescript
// Abstrae la lógica de acceso a datos
class ProductRepository {
  async createSession(...)
  async saveProducts(...)
  async getAllSessions(...)
  async searchProducts(...)
}
```

**3. `ProductPersistenceService`** (Service Layer)
```typescript
// Maneja la lógica de negocio
class ProductPersistenceService {
  async saveScrapeResult(url, result)
}
```

**4. Server Actions**
```typescript
// API para el frontend
export async function syncCatalog(...)
export async function getSessions(...)
export async function searchProducts(...)
```

---

## 🔄 Flujo de guardado automático

1. **Usuario scrapea una tienda**
   ```typescript
   syncCatalog({ url: "https://tienda.com" })
   ```

2. **Se ejecuta el scraping**
   - CatalogScrapeOrchestrator detecta la plataforma
   - Ejecuta el scraper apropiado (Shopify/WooCommerce)
   - Retorna productos al usuario

3. **Guardado en foreground** (bloqueante para devolver catalogId)
   ```typescript
   persistenceService.saveScrapeResult(url, result)
   ```
   - Crea un catalogo
   - Guarda todos los productos
   - Devuelve el catalogId para abrir `/catalog/[id]`

4. **Datos disponibles para consulta**
   - Se pueden consultar con `getSessions()`
   - Buscar con `searchProducts(query)`
   - Ver estadísticas con `getStats()`

---

## 📡 Server Actions Disponibles

### **Scraping:**

```typescript
// Scrapear y guardar automáticamente
await syncCatalog({ url, ...config })
```

### **Consultas:**

```typescript
// Obtener historial de scrapings
await getSessions(page = 1)
// Retorna: { sessions, total, page, totalPages }

// Obtener productos de una sesión
await getProductsBySession(sessionId, page = 1)
// Retorna: { products, total, page, totalPages }

// Buscar productos por título
await searchProducts(query, page = 1)
// Retorna: { products, total, page, totalPages }

// Obtener estadísticas
await getStats()
// Retorna: { totalSessions, totalProducts, byPlatform }

// Eliminar una sesión (y sus productos)
await deleteSession(sessionId)
```

---

## 🔍 Ejemplos de uso

### Ejemplo 1: Consultar sesiones desde el frontend

```typescript
'use client'

import { getSessions } from '@/app/actions/database-actions'

export function SessionHistory() {
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    async function loadSessions() {
      const { sessions } = await getSessions(1)
      setSessions(sessions)
    }
    loadSessions()
  }, [])

  return (
    <div>
      {sessions.map(session => (
        <div key={session.id}>
          <p>{session.url}</p>
          <p>{session.totalFound} productos</p>
          <p>{new Date(session.createdAt).toLocaleDateString()}</p>
        </div>
      ))}
    </div>
  )
}
```

### Ejemplo 2: Buscar productos

```typescript
const results = await searchProducts("vestido")
console.log(results.products) // Array de productos que contienen "vestido"
```

### Ejemplo 3: Ver estadísticas

```typescript
const stats = await getStats()
console.log(stats)
// {
//   totalSessions: 15,
//   totalProducts: 450,
//   byPlatform: {
//     shopify: 200,
//     woocommerce: 250
//   }
// }
```

---

## 🛠️ Comandos de Prisma útiles

```bash
# Ver el estado de las migraciones
npx prisma migrate status

# Crear una nueva migración
npx prisma migrate dev --name nombre_migracion

# Regenerar el cliente de Prisma
npx prisma generate

# Abrir Prisma Studio (GUI para ver los datos)
npx prisma studio

# Resetear la base de datos (¡CUIDADO! Borra todo)
npx prisma migrate reset

# Ver logs de la base de datos
npx prisma db pull
```

---

## 📈 Índices para performance

La base de datos tiene índices en:
- `platform` (búsquedas por plataforma)
- `createdAt` (ordenamiento por fecha)
- `externalId` (búsquedas por ID)
- `scrapeSessionId` (joins)

Esto asegura queries rápidas incluso con miles de productos.

---

## 🔐 Seguridad

- ✅ La contraseña de DB está en `.env` (no se sube a Git)
- ✅ Prisma sanitiza automáticamente las queries (previene SQL injection)
- ✅ Cascade Delete previene huérfanos en la DB
- ✅ Timestamps para auditoría

---

## 🚀 Próximas mejoras sugeridas

1. **Paginación en el frontend** para sesiones y productos
2. **Página de historial** para ver scrapings anteriores
3. **Exportar a CSV/Excel** desde la base de datos
4. **Gráficas** de productos scrapeados por día/plataforma
5. **Caché** de productos para búsquedas más rápidas
6. **Comparación de precios** entre scrapings

---

## ✅ Estado actual

- ✅ PostgreSQL corriendo en Docker (puerto 5432)
- ✅ Base de datos `scraper_db` creada
- ✅ Tablas `scrape_sessions` y `products` creadas
- ✅ Prisma Client configurado
- ✅ Repository Pattern implementado
- ✅ Guardado automático en background
- ✅ Server Actions para consultas
- ✅ Build exitoso

**Todo funciona y está listo para usar.**

Cada vez que scrapees una tienda, los productos se guardarán automáticamente en PostgreSQL.
