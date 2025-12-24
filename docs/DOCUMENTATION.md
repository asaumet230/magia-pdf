# 📚 Magia PDF v2 - Documentación Completa

> **Versión:** 2.0.0 | **Estado:** Production Ready | **Última actualización:** Diciembre 2024

---

## 📋 Índice

1. [Resumen del Proyecto](#resumen-del-proyecto)
2. [Funcionalidades Principales](#funcionalidades-principales)
3. [Arquitectura y Tecnologías](#arquitectura-y-tecnologías)
4. [Base de Datos](#base-de-datos)
5. [Guías de Uso](#guías-de-uso)
6. [Integraciones](#integraciones)
7. [Sistema CSV/Excel](#sistema-csvexcel)
8. [Roadmap](#roadmap)

---

## 🎯 Resumen del Proyecto

**Magia PDF v2** es una plataforma web completa para generar catálogos profesionales en PDF a partir de productos de tiendas online o archivos CSV/Excel con imágenes.

### Stack Tecnológico

```
Frontend:   Next.js 16 + React 19 + TypeScript + Tailwind CSS
Backend:    Next.js Server Actions + PostgreSQL + Prisma ORM
Storage:    Cloudinary (imágenes)
PDF:        Puppeteer + Chromium
Auth:       JWT + HTTP-only cookies + bcryptjs
```

### Características Destacadas

✅ Autenticación segura con JWT
✅ Integración Shopify (API completa)
✅ Integración WooCommerce (API + HTML fallback)
✅ Upload CSV/Excel con matching inteligente de imágenes
✅ Base de datos PostgreSQL robusta
✅ Generación de PDF en alta calidad
✅ Filtros avanzados de catálogo
✅ Arquitectura SOLID y Clean Architecture

---

## ⚙️ Funcionalidades Principales

### 1. Sistema de Autenticación

- Login/Registro con email y password
- Recuperación de contraseña
- Sesiones persistentes con JWT
- Cookies HTTP-only seguras
- Middleware de protección de rutas
- Hashing con bcryptjs

**Páginas:**
- `/login` - Inicio de sesión
- `/register` - Registro de usuarios
- `/login/forgot` - Recuperar contraseña

---

### 2. Integración con Tiendas Online

#### Shopify

**Características:**
- Scraping automático vía API de Shopify
- Extracción completa de productos (imágenes, precios, descripciones)
- Requiere Access Token (Admin API)
- Paginación automática

**Configuración:**
- Página: `/shopify-settings`
- Credenciales: Shop Domain + Access Token
- Storage: Encriptado en PostgreSQL

#### WooCommerce (Método Híbrido)

**Dos modos disponibles:**

1. **API REST (Recomendado)**
   - Consumer Key + Consumer Secret
   - Datos completos del producto
   - Más rápido y confiable

2. **Scraping HTML (Fallback)**
   - Sin credenciales necesarias
   - Activa automáticamente si API falla
   - Funciona con cualquier tienda pública

**Datos extraídos:**
- Galería completa de imágenes
- Variaciones (tallas, colores)
- Atributos, categorías, tags
- SKU, stock, precios
- Descripciones completas

**Configuración:**
- Página: `/woocommerce-settings`
- URL de la tienda
- Consumer Key/Secret (opcional)
- Strategy Pattern: cambia entre API/HTML automáticamente

**Cómo obtener credenciales:**
1. WordPress Admin → WooCommerce → Settings → Advanced → REST API
2. Crear nueva clave con permisos de "Lectura"
3. Copiar Consumer Key y Consumer Secret
4. Ingresar en Magia PDF

---

### 3. Sistema CSV/Excel + Imágenes

**Estado:** Production Ready (Arquitectura SOLID)

#### Características

**Upload de archivos:**
- Formatos: CSV, XLSX, XLS
- Límite: 10MB máximo
- Validación automática de estructura

**Upload de imágenes:**
- Formatos: JPG, PNG, WebP
- Límite: 5MB por imagen, 500 imágenes máximo
- Naming: nombrar archivos con SKU del producto

**Auto-detección de columnas:**
Detecta automáticamente:
- SKU: `sku`, `referencia`, `ref`, `codigo`, `code`, `id`
- Nombre: `nombre`, `name`, `producto`, `product`
- Precio: `precio`, `price`, `valor`, `pvp`
- Descripción: `descripcion`, `description`, `desc`
- Categoría: `categoria`, `category`, `tipo`

**Matching inteligente:**
- Normalización automática de SKUs
- Matching exacto con reportes de éxito
- Sugerencias para productos sin imagen
- Reporte completo de coincidencias

**Upload a Cloudinary:**
- Batch upload (5 imágenes en paralelo)
- Optimización automática de calidad
- CDN global con URLs HTTPS
- Estructura: `magia-pdf/{userId}/{catalogId}/{sku}`

#### Flujo de Usuario

```
1. Upload archivo CSV/Excel + imágenes
   ↓
2. Auto-detección y mapeo de columnas
   ↓
3. Validación de matching SKU → imágenes
   ↓
4. Upload a Cloudinary + guardado en DB
   ↓
5. Generación de catálogo PDF
```

#### Arquitectura (SOLID + Clean Architecture)

**Capas implementadas:**

```
Presentation Layer:
└── /app/create-from-csv-excel/page.tsx
└── /components/csv-catalog/

Application Layer:
└── /app/actions/csv-catalog-actions.ts

Domain Layer:
└── /lib/services/csv-catalog-orchestrator.ts

Infrastructure Layer:
├── /lib/parsers/          # Excel/CSV parsing
├── /lib/storage/          # Cloudinary integration
├── /lib/matchers/         # SKU matching
└── /lib/validators/       # File validation
```

**Principios SOLID aplicados:**
- Single Responsibility: Cada clase una responsabilidad
- Open/Closed: Fácil agregar nuevos parsers/storage
- Liskov Substitution: Implementaciones intercambiables
- Interface Segregation: Interfaces específicas
- Dependency Inversion: Depende de abstracciones

**Factory Pattern:**
- `FileParserFactory` - Crear parsers (Excel, CSV, futuro: JSON, Google Sheets)
- `StorageFactory` - Crear storage providers (Cloudinary, futuro: S3, Railway)

---

### 4. Gestión de Catálogos

**Lista de catálogos** (`/catalogs`)
- Vista completa de todos los catálogos
- Ordenamiento por fecha
- Filtros por estado
- Acciones: ver, descargar, archivar

**Detalle de catálogo** (`/catalog/[id]`)
- Vista completa del catálogo
- **Filtros avanzados:**
  - Por categorías
  - Por rango de precio
  - Por estado de stock
  - Búsqueda por nombre/SKU
- **Modos de visualización:**
  - Cards (grid responsive)
  - Tabla (compacta)
- Estadísticas del catálogo
- Descarga directa de PDF

---

### 5. Generación de PDF

**Tecnología:** Puppeteer + Chromium

**Características:**
- Generación en background (jobs asíncronos)
- Formato A4 profesional
- Alta calidad (deviceScaleFactor: 2)
- Imágenes optimizadas con lazy loading
- Page breaks automáticos
- Timeout: 30 segundos
- Configurado para Railway deployment

**Estados de jobs:**
- PENDING - En cola
- PROCESSING - Generando
- COMPLETED - Listo para descargar
- FAILED - Error con mensaje

**API Endpoint:** `/api/generate-pdf/route.ts`

---

## 🏗️ Arquitectura y Tecnologías

### Estructura del Proyecto

```
magia-pdf-v2/
├── app/
│   ├── actions/              # Server Actions (API backend)
│   ├── api/generate-pdf/     # PDF generation
│   ├── catalog/[id]/         # Catalog detail page
│   ├── catalogs/             # Catalog list
│   ├── create-from-csv-excel/ # CSV workflow
│   ├── login/, register/     # Auth pages
│   ├── shopify-settings/     # Shopify config
│   ├── woocommerce-settings/ # WooCommerce config
│   └── page.tsx              # Home
│
├── components/
│   ├── auth/                 # Login, Register components
│   ├── catalog/              # Catalog components
│   ├── csv-catalog/          # CSV workflow components
│   ├── home/                 # Home components
│   ├── products/             # Product display
│   ├── shared/               # Shared (EmptyState, Loading, Error)
│   └── ui/                   # Base UI (shadcn/ui)
│
├── lib/
│   ├── auth/                 # JWT, sessions, password hashing
│   ├── matchers/             # SKU matching algorithms
│   ├── parsers/              # CSV/Excel parsers
│   ├── repositories/         # Data access layer
│   ├── scrapers/             # Shopify/WooCommerce scrapers
│   ├── services/             # Business logic
│   ├── storage/              # Cloudinary integration
│   └── validators/           # File validators
│
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── migrations/           # Database migrations
│
└── docs/
    └── DOCUMENTATION.md      # Esta documentación
```

### Patrones de Diseño

- **Repository Pattern** - Separación de lógica de datos
- **Factory Pattern** - Creación de parsers/storage
- **Strategy Pattern** - WooCommerce API vs HTML
- **Dependency Injection** - Orquestadores con dependencias
- **Clean Architecture** - Separación en capas

---

## 📊 Base de Datos

### Schema PostgreSQL + Prisma

#### User
```prisma
id              String   # CUID único
email           String   # Único
password        String   # Hash bcrypt
name            String
catalogs        String[] # Array de IDs de catálogos
credentials     UserCredentials? # Relación 1:1
catalogEntries  Catalog[] # Relación 1:N
```

#### UserCredentials
```prisma
id                        String  # CUID
userId                    String  # FK a User (único)
wooCommerceConsumerKey    String?
wooCommerceConsumerSecret String?
wooCommerceStoreUrl       String?
shopifyAccessToken        String?
shopifyShopDomain         String?
```

#### Catalog
```prisma
id              String   # CUID
url             String   # URL de origen
platform        String   # shopify/woocommerce/csv
totalFound      Int      # Total de productos
status          String   # success/error
catalogName     String   # Nombre del catálogo
catalogSlug     String?  # Slug para URL
isActive        Boolean  # Activo/archivado
totalCategories Int      # Total de categorías
totalImages     Int      # Total de imágenes
totalValue      Float    # Valor total del catálogo
userId          String   # FK a User
products        Product[] # Relación 1:N
```

#### Product (Campos Extendidos)
```prisma
id               String  # CUID
externalId       String  # ID en tienda original
title            String  # Nombre del producto
price            String  # Precio actual
currency         String  # USD, EUR, etc.
image            String? # Imagen principal
images           Json?   # Galería completa [{id, src, alt}]
productUrl       String  # URL del producto
description      String? # Descripción larga
shortDescription String? # Descripción corta
sku              String? # SKU del producto
stock            Int?    # Cantidad en stock
stockStatus      String? # in_stock/out_of_stock
categories       Json?   # [{id, name, slug}]
tags             Json?   # [{id, name, slug}]
variations       Json?   # Tallas, colores [{id, sku, price, attributes}]
attributes       Json?   # [{name, options, variation}]
regularPrice     String? # Precio regular
salePrice        String? # Precio en oferta
onSale           Boolean # Si está en oferta
platform         String  # shopify/woocommerce/csv
rawData          Json?   # Datos completos del API (debugging)
catalogId        String  # FK a Catalog
```

**Campos extendidos permiten:**
- Guardar galería completa de imágenes
- Variaciones con precios y stock individual
- Atributos del producto
- Categorías y tags
- Precios regulares vs oferta
- Datos raw para debugging

#### CatalogJob
```prisma
id        String   # CUID
status    String   # PENDING/PROCESSING/COMPLETED/FAILED
fileUrl   String?  # URL del PDF generado
error     String?  # Mensaje de error si falla
jobType   String   # PDF/EXCEL/etc.
progress  Int      # 0-100%
catalogId String?  # FK a Catalog
userId    String   # FK a User
```

### Índices Optimizados

```
User: email
Catalog: platform, createdAt, userId, (userId + isActive)
Product: externalId, platform, catalogId, createdAt, sku
CatalogJob: userId, status
```

---

## 📖 Guías de Uso

### Configuración Inicial

**Variables de entorno (.env):**
```env
# Base de datos
DATABASE_URL="postgresql://user:pass@localhost:5432/magia_pdf"

# JWT
JWT_SECRET="tu-clave-secreta-super-segura"

# Cloudinary (para CSV + Imágenes)
CLOUDINARY_CLOUD_NAME="tu-cloud-name"
CLOUDINARY_API_KEY="tu-api-key"
CLOUDINARY_API_SECRET="tu-api-secret"
```

**Obtener credenciales de Cloudinary:**
1. Crear cuenta gratuita en [cloudinary.com](https://cloudinary.com)
2. Dashboard → copiar Cloud Name, API Key, API Secret
3. Free tier: 25GB storage + 25GB bandwidth/mes (~50,000 imágenes)

### Flujo de Trabajo: Shopify

1. Ir a `/shopify-settings`
2. Ingresar Shop Domain (ej: `mi-tienda.myshopify.com`)
3. Ingresar Access Token (Admin API)
4. Guardar credenciales
5. En Home, click "Shopify" para sincronizar
6. Ver productos y generar catálogo PDF

### Flujo de Trabajo: WooCommerce

**Con credenciales:**
1. Ir a `/woocommerce-settings`
2. Ingresar URL de la tienda
3. Ingresar Consumer Key y Secret (opcional pero recomendado)
4. Guardar y sincronizar

**Sin credenciales:**
- Solo ingresar URL de la tienda
- El sistema usa scraping HTML automáticamente

### Flujo de Trabajo: CSV + Imágenes

1. Preparar CSV con columnas: `sku`, `nombre`, `precio`, `descripcion`
2. Nombrar imágenes con SKU (ej: `PROD-001.jpg`)
3. Ir a `/create-from-csv-excel`
4. Upload archivo CSV + carpeta de imágenes
5. Confirmar mapeo de columnas (auto-detectado)
6. Revisar matching de imágenes
7. Confirmar y esperar generación
8. Descargar catálogo PDF

**Ejemplo CSV:**
```csv
sku,nombre,precio,descripcion,categoria
PROD-001,Producto 1,29.99,Descripción del producto,Categoría A
PROD-002,Producto 2,49.99,Otra descripción,Categoría B
```

---

## 🔄 Integraciones

### Cloudinary

**Uso:** Storage de imágenes para CSV + Imágenes

**Configuración:**
- Provider: `cloudinary`
- Batch upload: 5 en paralelo
- Optimización: calidad `auto:good`, formato `auto`
- Estructura folders: `magia-pdf/{userId}/{catalogId}/{sku}`

**Factory Pattern:**
```typescript
// Fácil cambiar a S3 o Railway Volumes
const storage = StorageFactory.create('cloudinary');
await storage.uploadImage(file, path);
```

### Puppeteer

**Uso:** Generación de PDF

**Configuración Railway:**
```typescript
const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});
```

**Características:**
- Timeout: 30s
- Quality: deviceScaleFactor 2
- Format: A4
- Print background: true

---

## 🗺️ Roadmap

### ✅ Completado (v2.0)

- Sistema de autenticación completo
- Integración Shopify
- Integración WooCommerce (API + HTML)
- CSV + Imágenes con Cloudinary
- Base de datos PostgreSQL robusta
- Generación de PDF en background
- UX mejorado (componentes reutilizables)
- Filtros avanzados de catálogo
- Campos extendidos de productos

### 🚧 En Desarrollo (v2.1)

- Preview de PDF antes de generar
- Tutorial interactivo paso a paso
- Wizard de configuración mejorado
- Tests unitarios e integración
- Documentación de API completa

### 🔮 Futuro (v2.2+)

**Features propuestas:**
- CSV + IA (generación de imágenes con DALL-E 3)
- Múltiples imágenes por producto
- Templates personalizables de PDF
- Editor visual drag & drop
- Colaboración en equipo
- Export a PowerPoint/HTML
- Marketplace de templates
- Analytics de catálogos
- Webhooks para auto-sincronización
- Integración BigCommerce, Magento

**Mejoras técnicas:**
- WebSockets para progress tracking
- Caché Redis para búsquedas
- Queue system con Bull/Inngest
- Tests E2E con Playwright
- CI/CD pipeline completo

---

## 🚀 Deployment

### Railway (Recomendado)

```bash
# 1. Instalar CLI
npm i -g @railway/cli

# 2. Login y crear proyecto
railway login
railway init

# 3. Agregar PostgreSQL
railway add

# 4. Configurar env vars en Railway Dashboard
# DATABASE_URL, JWT_SECRET, CLOUDINARY_*

# 5. Deploy
railway up
```

**Puppeteer en Railway:** Configuración incluida en `/app/api/generate-pdf/route.ts`

### Vercel

```bash
vercel

# Configurar en Dashboard:
# - Variables de entorno
# - PostgreSQL externo (Neon, Supabase, etc.)
```

**Nota:** Para Puppeteer en Vercel considerar `chrome-aws-lambda`

---

## 🛠️ Comandos Útiles

```bash
# Desarrollo
npm run dev              # Dev server (puerto 3000)
npm run build            # Production build
npm run start            # Production server

# Base de datos
npx prisma studio        # GUI para ver/editar datos
npx prisma migrate dev   # Nueva migración
npx prisma generate      # Regenerar Prisma Client
npx prisma db push       # Push schema sin migración

# Linting
npm run lint             # ESLint
```

---

## 📈 Métricas del Proyecto

**Código:**
- ~100+ archivos TypeScript
- ~40 componentes reutilizables
- 6 Server Actions principales
- 10 páginas completas
- ~2,500 líneas (feature CSV)

**Funcionalidades:**
- 2 integraciones de tiendas
- 1 sistema CSV/Excel completo
- 5 modelos de base de datos
- Sistema autenticación completo
- Generación PDF background

**Arquitectura:**
- Clean Architecture ✅
- SOLID Principles ✅
- Repository Pattern ✅
- Factory Pattern ✅
- Strategy Pattern ✅

---

## 🔐 Seguridad

- ✅ JWT con HTTP-only cookies
- ✅ Password hashing con bcryptjs
- ✅ SQL injection prevention (Prisma)
- ✅ CSRF protection
- ✅ Credenciales encriptadas en DB
- ✅ Middleware de autenticación
- ✅ Validación de inputs
- ✅ Rate limiting (recomendado para producción)

---

## 📞 Soporte y Contribución

**Documentación completa:** Este archivo
**Schema de DB:** `/prisma/schema.prisma`
**README principal:** `/README.md`

**Para contribuir:**
1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/nueva-feature`)
3. Commit cambios (`git commit -m 'Add feature'`)
4. Push a rama (`git push origin feature/nueva-feature`)
5. Crear Pull Request

---

**Última actualización:** Diciembre 24, 2024
**Versión:** 2.0.0
**Estado:** Production Ready 🚀
