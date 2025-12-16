# 📊 Página de Historial - Productos Guardados

Nueva página para consultar y explorar todos los productos scrapeados guardados en PostgreSQL.

---

## 🌐 Acceso

**URL**: `http://localhost:3000/history`

**Navegación**:
- Desde la página principal → Botón "Ver Historial" (esquina superior derecha)
- Desde el historial → Botón "Volver al scraper"

---

## 🎨 Características

### **1. Dashboard de Estadísticas**

Cards con métricas en tiempo real:
- **Total de Sesiones**: Cantidad de scrapings realizados
- **Total de Productos**: Productos guardados en la DB
- **Shopify**: Productos de tiendas Shopify
- **WooCommerce**: Productos de tiendas WooCommerce

### **2. Tabs de Visualización**

**Tab 1: Sesiones de Scraping**
- Lista de todas las sesiones
- URL scrapeada
- Plataforma (Shopify/WooCommerce)
- Estado (success/error)
- Total de productos encontrados
- Fecha y hora
- Botón para eliminar sesión

**Tab 2: Todos los Productos**
- Lista de todos los productos guardados
- Imágenes de productos
- Título, precio, moneda
- Link al producto original
- Descripción
- Plataforma
- Búsqueda por nombre
- Paginación (20 productos por página)

---

## 🔍 Funcionalidades

### **Búsqueda de Productos**
```typescript
// Buscar por nombre
"vestido" → Encuentra todos los productos con "vestido" en el título
```

- Case insensitive (no importan mayúsculas/minúsculas)
- Búsqueda parcial (encuentra coincidencias parciales)
- Botón para limpiar búsqueda
- Enter para buscar

### **Paginación**
- 10 sesiones por página
- 20 productos por página
- Botones "Anterior" y "Siguiente"
- Indicador de página actual

### **Eliminar Sesiones**
- Click en icono de papelera
- Confirmación antes de eliminar
- **Cascade delete**: Elimina la sesión y todos sus productos

---

## 🏗️ Arquitectura de Componentes

```
/history/page.tsx (Página principal)
    ├── StatsCards (Estadísticas)
    │   └── StatCard × 4
    ├── Tabs (Sesiones vs Productos)
    ├── SessionsList
    │   ├── SessionCard × N
    │   └── Pagination
    └── ProductsTable
        ├── SearchInput
        ├── ProductRow × N
        └── Pagination
```

### Componentes modulares (SOLID):

**`StatsCards.tsx`**
- Single Responsibility: Solo muestra estadísticas
- Maneja loading states
- Cards independientes

**`SessionsList.tsx`**
- Lista de sesiones con paginación
- Eliminar sesiones
- Estados de loading y empty

**`ProductsTable.tsx`**
- Lista de productos con imágenes
- Búsqueda integrada
- Paginación
- Manejo de imágenes con fallback

**`SearchBar.tsx`**
- Input de búsqueda reutilizable
- Botón clear
- Enter key support

---

## 💾 Datos Mostrados

### Sesión:
```typescript
{
  id: string
  url: string
  platform: "shopify" | "woocommerce"
  totalFound: number
  status: "success" | "error"
  errorMessage?: string
  createdAt: Date
}
```

### Producto:
```typescript
{
  id: string
  externalId: string
  title: string
  price: string
  currency: string
  image?: string
  productUrl: string
  description?: string
  platform: string
  createdAt: Date
  updatedAt: Date
}
```

---

## 🎨 Diseño

### **Colores y Temas:**
- Background: Gradient azul/blanco/púrpura
- Cards: Blanco con sombra
- Hover effects en cards
- Gradientes en badges de precio
- Iconos de Lucide React

### **Responsive:**
- Grid adaptativo (1 columna móvil, 4 columnas desktop)
- Tabs horizontales en desktop
- Imágenes optimizadas con Next.js Image
- Diseño mobile-first

### **Estados:**
- **Loading**: Skeleton loaders animados
- **Empty**: Mensajes amigables con iconos
- **Error**: Fallback de imágenes

---

## 🚀 Flujo de Usuario

### Escenario 1: Ver sesiones
1. Usuario hace click en "Ver Historial"
2. Se carga la página `/history`
3. Se muestran estadísticas
4. Por defecto, tab "Sesiones" activo
5. Lista de sesiones ordenadas por fecha (más reciente primero)
6. Puede eliminar sesiones

### Escenario 2: Buscar productos
1. Usuario cambia a tab "Todos los Productos"
2. Se cargan productos de la última sesión
3. Usuario escribe en el buscador: "zapatos"
4. Presiona Enter o click en "Buscar"
5. Se muestran solo productos que contienen "zapatos"
6. Puede navegar por páginas
7. Click en "X" para limpiar búsqueda

### Escenario 3: Ver producto original
1. Usuario ve un producto interesante
2. Click en el icono de link externo
3. Se abre la página del producto en nueva pestaña

---

## 📊 Server Actions Utilizados

```typescript
// Estadísticas
const stats = await getStats()
// → { totalSessions, totalProducts, byPlatform }

// Sesiones
const data = await getSessions(page)
// → { sessions, total, page, totalPages }

// Productos por sesión
const data = await getProductsBySession(sessionId, page)
// → { products, total, page, totalPages }

// Búsqueda
const data = await searchProducts(query, page)
// → { products, total, page, totalPages }

// Eliminar
await deleteSession(sessionId)
// → { success: boolean }
```

---

## 🔄 Actualización de Datos

Los datos se actualizan automáticamente:
1. Cada vez que scrapeeas una tienda, se guardan en PostgreSQL
2. Al entrar a `/history`, se cargan datos frescos
3. Al eliminar una sesión, la lista se recarga
4. Al cambiar de página, se cargan nuevos datos

---

## ✨ Mejoras Futuras Sugeridas

1. **Filtros avanzados**
   - Por rango de precio
   - Por fecha de scraping
   - Por plataforma

2. **Exportar datos**
   - Exportar a CSV
   - Exportar a Excel
   - Exportar a JSON

3. **Gráficas**
   - Productos scrapeados por día
   - Comparación de precios
   - Distribución por plataforma

4. **Favoritos**
   - Marcar productos como favoritos
   - Lista de wishlist

5. **Comparación**
   - Comparar precios entre sesiones
   - Detectar cambios de precio

6. **Vista de detalles**
   - Modal con información completa del producto
   - Más imágenes del producto

---

## 🎯 Componentes Reutilizables

Los componentes están diseñados para ser reutilizables:

```typescript
// Usar en otra página
import { StatsCards } from '@/app/components/history/StatsCards'
import { ProductsTable } from '@/app/components/history/ProductsTable'
import { SearchBar } from '@/app/components/history/SearchBar'
```

---

**¡La página de historial está lista y funcionando!** 🎉

Accede a `http://localhost:3000/history` para verla en acción.
