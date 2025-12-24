# 📄 Magia PDF v2

> Plataforma profesional para crear catálogos en PDF a partir de productos de tiendas online o archivos CSV/Excel.

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.19-2D3748)](https://www.prisma.io/)

---

## 🎯 ¿Qué es Magia PDF?

**Magia PDF v2** te permite generar catálogos profesionales en PDF de forma automática conectando tus productos desde:

- **Shopify** - Sincronización automática vía API
- **WooCommerce** - API REST o scraping HTML inteligente
- **CSV/Excel + Imágenes** - Upload manual con matching automático de imágenes

### Características principales

✅ **Integración completa con tiendas online**
✅ **Sistema CSV/Excel con arquitectura SOLID**
✅ **Matching inteligente de imágenes por SKU**
✅ **Base de datos PostgreSQL robusta**
✅ **Generación de PDF en alta calidad**
✅ **Autenticación segura con JWT**
✅ **UX moderna y responsive**
✅ **Filtros avanzados de catálogo**

---

## 🚀 Inicio Rápido

### Requisitos previos

- Node.js 18+
- PostgreSQL 14+
- Cuenta de Cloudinary (gratis)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/magia-pdf-v2.git
cd magia-pdf-v2

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Inicializar base de datos
npx prisma migrate deploy
npx prisma generate

# Iniciar servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

---

## ⚙️ Configuración

### Variables de Entorno (.env)

```env
# Base de datos PostgreSQL
DATABASE_URL="postgresql://usuario:password@localhost:5432/magia_pdf"

# JWT para autenticación
JWT_SECRET="tu-clave-secreta-super-segura"

# Cloudinary (para CSV + Imágenes)
CLOUDINARY_CLOUD_NAME="tu-cloud-name"
CLOUDINARY_API_KEY="tu-api-key"
CLOUDINARY_API_SECRET="tu-api-secret"

# Opcional
IMAGE_STORAGE_PROVIDER="cloudinary"
NODE_ENV="development"
```

### Obtener credenciales de Cloudinary

1. Crear cuenta gratuita en [cloudinary.com](https://cloudinary.com)
2. En el Dashboard, copiar:
   - Cloud Name
   - API Key
   - API Secret
3. Pegar en `.env`

**Free Tier incluye:**
- 25GB almacenamiento
- 25GB bandwidth/mes
- ~50,000 imágenes

---

## 📖 Guías de Uso

### 1. Conectar Shopify

1. Ir a configuración de Shopify (`/shopify-settings`)
2. Ingresar:
   - **Shop Domain:** `tu-tienda.myshopify.com`
   - **Access Token:** Token de Admin API
3. Guardar credenciales
4. En Home, click en "Shopify" para sincronizar productos

**Cómo obtener Access Token:**
- Ver [documentación de Shopify](https://shopify.dev/docs/apps/auth/admin-app-access-tokens)

### 2. Conectar WooCommerce

**Opción 1: Con credenciales API (Recomendado)**

1. Ir a configuración de WooCommerce (`/woocommerce-settings`)
2. En WordPress: `WooCommerce → Settings → Advanced → REST API`
3. Crear nueva clave con permisos de **Lectura**
4. Copiar Consumer Key y Consumer Secret
5. Ingresar en Magia PDF
6. Guardar y sincronizar

**Opción 2: Sin credenciales (Scraping HTML)**

- No requiere configuración
- Funciona con cualquier tienda WooCommerce pública
- Automáticamente se usa como fallback

Ver: [`/docs/woocommerce-api.md`](./docs/woocommerce-api.md)

### 3. Crear catálogo desde CSV/Excel

1. Ir a "CSV + Imágenes" desde Home
2. **Paso 1:** Upload archivo CSV/Excel + imágenes (nombrar con SKU)
3. **Paso 2:** Confirmar mapeo de columnas (auto-detectado)
4. **Paso 3:** Revisar matching de imágenes
5. **Paso 4:** Generar catálogo

**Formato recomendado de CSV:**

```csv
sku,nombre,precio,descripcion,categoria
PROD-001,Producto 1,29.99,Descripción del producto,Categoría A
PROD-002,Producto 2,49.99,Otra descripción,Categoría B
```

**Naming de imágenes:**
- `PROD-001.jpg` → se asocia al producto con SKU "PROD-001"
- Formatos: JPG, PNG, WebP
- Tamaño máx: 5MB por imagen

Ver: [`/docs/CSV_IMAGENES_FEATURE.md`](./docs/CSV_IMAGENES_FEATURE.md)

---

## 🏗️ Arquitectura

### Stack Tecnológico

```
Frontend:
├── Next.js 16 (App Router)
├── React 19
├── TypeScript 5
├── Tailwind CSS 4
└── shadcn/ui

Backend:
├── Next.js Server Actions
├── PostgreSQL + Prisma ORM
├── Cloudinary (storage)
└── Puppeteer (PDF)

Arquitectura:
├── Clean Architecture
├── SOLID Principles
├── Repository Pattern
└── Factory Pattern
```

### Estructura del Proyecto

```
magia-pdf-v2/
├── app/
│   ├── actions/              # Server Actions
│   │   ├── auth-actions.ts
│   │   ├── catalog-management.ts
│   │   ├── credentials-actions.ts
│   │   └── csv-catalog-actions.ts
│   │
│   ├── api/
│   │   └── generate-pdf/     # PDF generation endpoint
│   │
│   ├── catalog/              # Catalog pages
│   │   ├── [id]/             # Catalog detail
│   │   └── page.tsx          # Catalog list
│   │
│   ├── create-from-csv-excel/  # CSV workflow
│   ├── login/                # Auth pages
│   ├── register/
│   ├── shopify-settings/     # Shopify config
│   ├── woocommerce-settings/ # WooCommerce config
│   └── page.tsx              # Home
│
├── components/
│   ├── auth/                 # Login, Register
│   ├── catalog/              # Catalog components
│   ├── csv-catalog/          # CSV components
│   ├── home/                 # Home components
│   ├── products/             # Product display
│   ├── shared/               # Shared components
│   └── ui/                   # Base UI (shadcn/ui)
│
├── lib/
│   ├── auth/                 # Authentication system
│   ├── matchers/             # SKU matching
│   ├── parsers/              # CSV/Excel parsers
│   ├── repositories/         # Data access layer
│   ├── scrapers/             # Shopify/WooCommerce scrapers
│   ├── services/             # Business logic
│   ├── storage/              # Cloudinary integration
│   └── validators/           # Validation utilities
│
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── migrations/           # DB migrations
│
├── docs/                     # Documentation
│   ├── FEATURES.md           # Feature documentation
│   ├── CSV_IMAGENES_FEATURE.md
│   ├── woocommerce-api.md
│   ├── database.md
│   └── archive/              # Archived docs
│
└── public/                   # Static assets
```

---

## 📊 Base de Datos

### Modelos Principales

**User**
- Información del usuario
- Relación con credenciales y catálogos

**UserCredentials**
- Credenciales de Shopify (Access Token, Shop Domain)
- Credenciales de WooCommerce (Consumer Key/Secret, Store URL)

**Catalog**
- Catálogos generados
- Metadata: nombre, plataforma, total productos, valor
- Estados: activo, archivado

**Product**
- Productos scrapeados/importados
- Campos básicos: título, precio, imagen, descripción
- **Campos extendidos:**
  - Galería de imágenes (JSON)
  - Variaciones: tallas, colores (JSON)
  - Atributos, categorías, tags (JSON)
  - SKU, stock, precios de oferta
  - Datos raw del API (debugging)

**CatalogJob**
- Jobs de generación de PDF
- Estados: PENDING, PROCESSING, COMPLETED, FAILED
- Progress tracking

Ver schema completo: [`/prisma/schema.prisma`](./prisma/schema.prisma)

---

## 🧪 Comandos Útiles

```bash
# Desarrollo
npm run dev              # Servidor de desarrollo
npm run build            # Build para producción
npm run start            # Iniciar producción

# Base de datos
npx prisma studio        # GUI para ver datos
npx prisma migrate dev   # Crear nueva migración
npx prisma generate      # Regenerar cliente Prisma
npx prisma db push       # Push cambios sin migración

# Linting
npm run lint             # ESLint
```

---

## 🚢 Deployment

### Railway (Recomendado)

```bash
# 1. Instalar Railway CLI
npm i -g @railway/cli

# 2. Login
railway login

# 3. Inicializar proyecto
railway init

# 4. Agregar PostgreSQL
railway add

# 5. Configurar variables de entorno en Railway Dashboard
# DATABASE_URL, JWT_SECRET, CLOUDINARY_*

# 6. Deploy
railway up
```

**Configuración especial para Puppeteer:**
- Railway incluye configuración para Chromium
- Ver `/app/api/generate-pdf/route.ts`

### Vercel

```bash
# 1. Instalar Vercel CLI
npm i -g vercel

# 2. Deploy
vercel

# 3. Configurar variables de entorno en Vercel Dashboard
# 4. Conectar PostgreSQL (Vercel Postgres o externo)
```

**Nota:** Para Puppeteer en Vercel, considerar usar [chrome-aws-lambda](https://github.com/alixaxel/chrome-aws-lambda)

---

## 📚 Documentación

**[📖 Documentación Completa](./docs/DOCUMENTATION.md)** - Toda la documentación unificada:
- Resumen del proyecto
- Funcionalidades principales
- Arquitectura y tecnologías
- Base de datos (schema completo)
- Guías de uso (Shopify, WooCommerce, CSV)
- Integraciones (Cloudinary, Puppeteer)
- Roadmap y features futuras
- Deployment y comandos útiles

---

## 🗺️ Roadmap

### ✅ Completado (v2.0)
- Sistema de autenticación completo
- Integración Shopify
- Integración WooCommerce (API + HTML)
- CSV + Imágenes con Cloudinary
- Base de datos PostgreSQL
- Generación de PDF
- UX mejorado (Sprint 1)
- Filtros avanzados de catálogo

### 🚧 En Desarrollo (v2.1)
- Preview de PDF antes de generar
- Tutorial interactivo
- Wizard paso a paso para configuración
- Tests unitarios

### 🔮 Futuro (v2.2+)
- CSV + IA (generación de imágenes con DALL-E)
- Múltiples imágenes por producto
- Templates personalizables de PDF
- Colaboración en equipo
- Export a PowerPoint/HTML
- Marketplace de templates

---

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/amazing-feature`)
3. Commit los cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abrir un Pull Request

---

## 📝 Licencia

Este proyecto es privado y propietario.

---

## 👤 Autor

**Alquimia Studio**

- Website: [alquimia.studio](https://alquimia.studio)
- GitHub: [@alquimia-studio](https://github.com/alquimia-studio)

---

## 🙏 Agradecimientos

- [Next.js](https://nextjs.org/)
- [Prisma](https://www.prisma.io/)
- [Cloudinary](https://cloudinary.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Puppeteer](https://pptr.dev/)

---

## 📞 Soporte

¿Problemas o preguntas?

- 📧 Email: soporte@alquimia.studio
- 📖 Docs: [/docs](./docs)
- 🐛 Issues: [GitHub Issues](https://github.com/tu-usuario/magia-pdf-v2/issues)

---

**Última actualización:** Diciembre 24, 2024
**Versión:** 2.0.0
**Estado:** Production Ready
