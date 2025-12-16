# 📦 Información Extendida de Productos

La aplicación ahora guarda **toda la información disponible** de los productos WooCommerce, incluyendo imágenes adicionales, variaciones, atributos, categorías, tags y mucho más.

---

## 🎯 ¿Qué se guarda ahora?

### **Antes:**
```json
{
  "id": "123",
  "title": "Vestido Largo",
  "price": "365000",
  "image": "imagen1.jpg",
  "description": "Descripción..."
}
```

### **Ahora (WooCommerce API):**
```json
{
  "id": "123",
  "title": "Vestido Largo Fiesta",
  "price": "365000",
  "currency": "USD",

  // IMAGEN PRINCIPAL
  "image": "imagen1.jpg",

  // GALERÍA COMPLETA
  "images": [
    { "id": 1, "src": "imagen1.jpg", "alt": "Vista frontal" },
    { "id": 2, "src": "imagen2.jpg", "alt": "Vista trasera" },
    { "id": 3, "src": "imagen3.jpg", "alt": "Detalle" }
  ],

  // DESCRIPCIONES
  "description": "Descripción larga...",
  "shortDescription": "Vestido elegante para eventos especiales",

  // SKU Y STOCK
  "sku": "VEST-001",
  "stock": 15,
  "stockStatus": "in_stock",

  // CATEGORÍAS
  "categories": [
    { "id": 5, "name": "Vestidos", "slug": "vestidos" },
    { "id": 12, "name": "Fiesta", "slug": "fiesta" }
  ],

  // TAGS
  "tags": [
    { "id": 3, "name": "Elegante", "slug": "elegante" },
    { "id": 7, "name": "Noche", "slug": "noche" }
  ],

  // ATRIBUTOS
  "attributes": [
    {
      "name": "Color",
      "options": ["Rojo", "Negro", "Azul"],
      "variation": true
    },
    {
      "name": "Talla",
      "options": ["XS", "S", "M", "L", "XL"],
      "variation": true
    }
  ],

  // VARIACIONES (TALLAS, COLORES, ETC.)
  "variations": [
    {
      "id": 456,
      "sku": "VEST-001-RED-S",
      "price": "365000",
      "regularPrice": "420000",
      "salePrice": "365000",
      "onSale": true,
      "stock": 5,
      "stockStatus": "in_stock",
      "image": { "src": "vest-red-s.jpg", "alt": "Rojo S" },
      "attributes": [
        { "name": "Color", "option": "Rojo" },
        { "name": "Talla", "option": "S" }
      ]
    },
    {
      "id": 457,
      "sku": "VEST-001-BLACK-M",
      "price": "365000",
      "stock": 10,
      "attributes": [
        { "name": "Color", "option": "Negro" },
        { "name": "Talla", "option": "M" }
      ]
    }
  ],

  // PRECIOS ADICIONALES
  "regularPrice": "420000",
  "salePrice": "365000",
  "onSale": true,

  // DATOS COMPLETOS DEL API (para debugging)
  "rawData": { /* objeto completo de WooCommerce */ }
}
```

---

## 📊 Campos de la Base de Datos

### **Tabla `products` actualizada:**

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String | ID único en la DB |
| `externalId` | String | ID en la tienda original |
| `title` | String | Nombre del producto |
| `price` | String | Precio actual |
| `currency` | String | Moneda (USD, EUR, etc.) |
| **`image`** | String? | URL imagen principal |
| **`images`** | **JSON** | **Array de todas las imágenes** |
| `productUrl` | String | URL del producto |
| `description` | Text | Descripción larga |
| **`shortDescription`** | **Text** | **Descripción corta** |
| **`sku`** | **String?** | **SKU del producto** |
| **`stock`** | **Int?** | **Cantidad en stock** |
| **`stockStatus`** | **String?** | **in_stock, out_of_stock** |
| **`categories`** | **JSON** | **Array de categorías** |
| **`tags`** | **JSON** | **Array de tags** |
| **`variations`** | **JSON** | **Array de variaciones (tallas, colores)** |
| **`attributes`** | **JSON** | **Atributos del producto** |
| **`regularPrice`** | **String?** | **Precio regular** |
| **`salePrice`** | **String?** | **Precio en oferta** |
| **`onSale`** | **Boolean** | **Si está en oferta** |
| `platform` | String | shopify/woocommerce |
| **`rawData`** | **JSON** | **Datos completos del API** |
| `scrapeSessionId` | String | FK a sesión |
| `createdAt` | DateTime | Fecha de creación |
| `updatedAt` | DateTime | Última actualización |

---

## 🎨 Visualización en la Página de Historial

### **Botón "Más información del producto"**

Al hacer click, se despliega:

#### **1. Galería de Imágenes**
```
┌────────────────────────────────────┐
│ 🖼️ Galería (5 imágenes)           │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐          │
│ │ 1 │ │ 2 │ │ 3 │ │ 4 │          │
│ └───┘ └───┘ └───┘ └───┘          │
└────────────────────────────────────┘
```

#### **2. Variaciones**
```
┌────────────────────────────────────┐
│ 📐 Variaciones (3)                 │
│ ┌────────────────────────────────┐ │
│ │ [Color: Rojo] [Talla: S]       │ │
│ │ $365,000  Stock: 5  SKU: V-R-S │ │
│ │                          [img] │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

#### **3. Atributos**
```
┌────────────────────────────────────┐
│ 📦 Atributos                       │
│ Color: [Rojo] [Negro] [Azul]       │
│ Talla: [XS] [S] [M] [L] [XL]       │
└────────────────────────────────────┘
```

#### **4. Categorías y Tags**
```
┌────────────────────────────────────┐
│ 🏷️ Categorías                      │
│ [Vestidos] [Fiesta] [Elegante]     │
│                                    │
│ 🏷️ Tags                            │
│ #elegante #noche #especial         │
└────────────────────────────────────┘
```

#### **5. Información del Producto**
```
┌────────────────────────────────────┐
│ ℹ️ Información del producto        │
│ SKU: VEST-001                      │
│ Stock: 15                          │
│ Estado: [En stock]                 │
│ [¡EN OFERTA!]                      │
└────────────────────────────────────┘
```

---

## 🔧 Cómo Funciona

### **1. Scraping con WooCommerce API**

Cuando usas credenciales de WooCommerce:

```typescript
// Automáticamente captura:
const product = await woocommerceAPI.getProduct(id)

// Luego carga variaciones:
const variations = await woocommerceAPI.getVariations(id)

// Todo se guarda en la DB
```

### **2. Datos guardados en PostgreSQL**

Los campos JSON permiten flexibilidad:

```sql
-- Ejemplo de consulta
SELECT
  title,
  images,
  variations,
  categories
FROM products
WHERE id = 'xxx';
```

### **3. Visualización en Frontend**

El componente `ProductDetails` muestra todo automáticamente:

```typescript
<ProductDetails product={product} />
```

---

## 🚀 Casos de Uso

### **Caso 1: Producto con Variaciones**

**Ejemplo:** Camiseta con 3 colores y 5 tallas

- Se guardan **15 variaciones** (3 × 5)
- Cada variación tiene:
  - Precio específico
  - Stock específico
  - Imagen específica
  - SKU único

### **Caso 2: Producto con Galería**

**Ejemplo:** Zapatos con 10 fotos

- Imagen principal visible siempre
- Al expandir, se ven todas las 10 fotos
- Cada imagen con su alt text

### **Caso 3: Producto en Oferta**

**Ejemplo:** Producto con descuento

- `regularPrice`: $500,000
- `salePrice`: $350,000
- `onSale`: true
- Badge especial "¡EN OFERTA!"

---

## 📈 Ventajas

### **1. Información Completa**
- No pierdes ningún dato de la API
- Todo queda guardado para análisis

### **2. Trazabilidad**
- `rawData` guarda el objeto completo
- Útil para debugging

### **3. Búsquedas Avanzadas**
- Buscar por SKU
- Filtrar por categoría
- Filtrar por disponibilidad

### **4. Análisis de Inventario**
- Ver productos con stock bajo
- Identificar productos en oferta
- Analizar variaciones más vendidas

---

## 🔍 Queries Útiles

### **Buscar productos con variaciones:**
```typescript
const productsWithVariations = await prisma.product.findMany({
  where: {
    variations: {
      not: null
    }
  }
})
```

### **Buscar productos en oferta:**
```typescript
const onSaleProducts = await prisma.product.findMany({
  where: {
    onSale: true
  }
})
```

### **Buscar por SKU:**
```typescript
const product = await prisma.product.findFirst({
  where: {
    sku: "VEST-001"
  }
})
```

---

## ⚙️ Configuración

### **Migración Aplicada:**
```bash
✅ Migration: 20251213142915_add_extended_product_fields
```

### **Nuevos Índices:**
- `sku` (búsqueda rápida por SKU)
- Índices existentes mantenidos

---

## 📝 Ejemplo Real

Después de scrapear una tienda WooCommerce con la API:

```json
{
  "title": "Vestido Largo Fiesta Morado",
  "price": "365,000.00",
  "regularPrice": "450,000.00",
  "onSale": true,
  "sku": "VLF-001",
  "stock": 8,
  "images": [
    { "src": "vest-1.jpg", "alt": "Vista frontal" },
    { "src": "vest-2.jpg", "alt": "Vista trasera" },
    { "src": "vest-3.jpg", "alt": "Detalle bordado" }
  ],
  "categories": [
    { "name": "Vestidos" },
    { "name": "Fiesta" }
  ],
  "tags": [
    { "name": "Elegante" },
    { "name": "Noche" }
  ],
  "attributes": [
    {
      "name": "Talla",
      "options": ["S", "M", "L"]
    }
  ],
  "variations": [
    {
      "sku": "VLF-001-S",
      "price": "365,000.00",
      "stock": 3,
      "attributes": [{ "name": "Talla", "option": "S" }]
    },
    {
      "sku": "VLF-001-M",
      "price": "365,000.00",
      "stock": 5,
      "attributes": [{ "name": "Talla", "option": "M" }]
    }
  ]
}
```

---

## ✅ Estado Actual

- ✅ Schema actualizado
- ✅ Migración aplicada
- ✅ WooCommerce API scraper actualizado
- ✅ Tipos TypeScript actualizados
- ✅ Repository actualizado
- ✅ Componente ProductDetails creado
- ✅ Visualización en /history
- ✅ Build exitoso

**¡Ahora capturas y guardas TODA la información de productos WooCommerce!** 🎉
