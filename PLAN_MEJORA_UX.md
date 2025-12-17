# 📋 PLAN DE MEJORA UX/UI - MAGIA PDF v2

## 1. 🚨 PROBLEMAS UX COMUNES EN MVPS COMO ESTE

### Problemas detectados en flujos similares:

**❌ Síndrome de la "hoja en blanco"**
- Usuario llega al Home y no sabe qué hacer primero
- Demasiadas opciones sin jerarquía clara
- Falta de onboarding contextual

**❌ Confusión entre "método de ingreso" vs "objetivo final"**
- El usuario piensa en "quiero un catálogo" no en "quiero conectar Shopify"
- Mezcla de opciones técnicas (API, CSV) con objetivos de negocio

**❌ Fricción en setup técnico**
- Pedimos credenciales API sin explicar por qué ni cómo obtenerlas
- No hay diferenciación clara entre "quick start" vs "setup avanzado"

**❌ Falta de contexto visual**
- No se muestra un preview del PDF resultante antes de generarlo
- Usuario no entiende el valor hasta el final del flujo

**❌ Ausencia de progressive disclosure**
- Todas las opciones se muestran simultáneamente
- No hay un camino "happy path" recomendado

---

## 2. 🎯 PROPUESTA DE ESTRUCTURA DEL HOME

### **Filosofía de diseño: "Objetivo primero, método después"**

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: Logo | Mis Catálogos (badge) | Historial | Avatar  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                                                               │
│           🎨 Crea tu Catálogo en PDF en minutos              │
│                                                               │
│        Conecta tu tienda o sube tus productos                │
│                                                               │
│   [Tengo una tienda online]  [Tengo archivos CSV/Excel]      │
│                                                               │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  👉 Paso 1: ¿De dónde vienen tus productos?                  │
└─────────────────────────────────────────────────────────────┘

/* SI SELECCIONA "TIENDA ONLINE" */

┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│   🛍️ Shopify     │  │  🔌 WooCommerce  │  │  🌐 Otra (Próx)  │
│                  │  │                  │  │                  │
│ ✓ Sin código     │  │ ✓ WordPress      │  │  Coming soon...  │
│ ✓ Setup 2 mins   │  │ ✓ Auto-sync      │  │                  │
│                  │  │                  │  │                  │
│ [Conectar] ───────┼──┼ [Conectar] ────┼──┼─────────────────┤
└──────────────────┘  └──────────────────┘  └──────────────────┘

/* SI SELECCIONA "ARCHIVOS" */

┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ 📊 CSV + Imágenes│  │ 🤖 CSV + IA      │  │ 📄 Excel + Imgs  │
│                  │  │                  │  │                  │
│ Sube datos       │  │ IA genera        │  │ Para retailers   │
│ y fotos          │  │ las imágenes     │  │ tradicionales    │
│                  │  │                  │  │                  │
│ [Comenzar] ──────┼──┼ [Comenzar] ─────┼──┼ [Comenzar] ─────┤
└──────────────────┘  └──────────────────┘  └──────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  💡 ¿Primera vez? → Ver tutorial de 30 segundos              │
└─────────────────────────────────────────────────────────────┘

/* ESTADO INICIAL (Primera visita) */
┌─────────────────────────────────────────────────────────────┐
│                  📦 Aún no tienes catálogos                  │
│                                                               │
│  Crea tu primer catálogo en menos de 5 minutos:              │
│  1. Conecta tu fuente de productos                           │
│  2. Personaliza el diseño (opcional)                         │
│  3. Genera y descarga tu PDF                                 │
│                                                               │
│              [🚀 Crear mi primer catálogo]                   │
└─────────────────────────────────────────────────────────────┘

/* ESTADO CON CATÁLOGOS PREVIOS */
┌─────────────────────────────────────────────────────────────┐
│  Tus últimos catálogos (3):                                  │
│                                                               │
│  🟢 Catálogo Verano 2024.pdf        ↓ Descargar | 🔄 Regen  │
│  🟡 Productos Shopify 12-15.pdf     Procesando... 45%        │
│  🔴 Fallido - Catálogo Nov.pdf      ⚠️ Ver error | ↻ Retry  │
│                                                               │
│              [+ Crear nuevo catálogo]                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. 🛤️ FLUJO IDEAL DEL USUARIO (PASO A PASO)

### **FLUJO A: SHOPIFY (Caso óptimo - 80% de usuarios)**

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Home    │ → │ Conectar │ → │ Preview  │ → │ Download │
│          │    │ Shopify  │    │ Productos│    │   PDF    │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
   1 click      2 inputs        Validar         Esperar
                (URL + Token)   + Generar       + Obtener
```

**Paso 1: Home → Click en "Conectar Shopify"**
- CTA principal destacado
- Badge "Más popular" o "Recomendado"

**Paso 2: Modal/Wizard de Conexión**
```
┌─────────────────────────────────────────────┐
│ 🛍️ Conectar tu tienda Shopify               │
│                                              │
│ Paso 1 de 2                                  │
│ ▓▓▓▓▓▓▓▓▓▓░░░░░░░░ 50%                      │
│                                              │
│ 📍 URL de tu tienda                          │
│ ┌─────────────────────────────────────────┐ │
│ │ mi-tienda.myshopify.com                 │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ 🔐 Access Token (Admin API)                  │
│ ┌─────────────────────────────────────────┐ │
│ │ shpat_••••••••••••••                    │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ ❓ ¿Cómo obtengo mi Access Token?            │
│    → Ver guía paso a paso (2 mins)           │
│                                              │
│      [Cancelar]         [Continuar →]       │
└─────────────────────────────────────────────┘
```

**Paso 3: Preview de Productos**
```
┌─────────────────────────────────────────────┐
│ ✓ Conexión exitosa                           │
│                                              │
│ Se encontraron 47 productos                  │
│                                              │
│ ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐     │
│ │ Prod │  │ Prod │  │ Prod │  │ +44  │     │
│ │  1   │  │  2   │  │  3   │  │ más  │     │
│ └──────┘  └──────┘  └──────┘  └──────┘     │
│                                              │
│ ⚙️ Personalizar diseño (opcional)            │
│    • Portada                                 │
│    • Colores                                 │
│    • Información de contacto                 │
│                                              │
│    [← Cambiar fuente]  [Generar PDF →]      │
└─────────────────────────────────────────────┘
```

**Paso 4: Generación + Descarga**
```
┌─────────────────────────────────────────────┐
│ 🎨 Generando tu catálogo...                  │
│                                              │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░ 75%                     │
│                                              │
│ ✓ Productos procesados                       │
│ ✓ Imágenes optimizadas                       │
│ ⏳ Creando PDF...                            │
│                                              │
│ Tiempo estimado: 30 segundos                 │
└─────────────────────────────────────────────┘

/* Cuando termina */

┌─────────────────────────────────────────────┐
│ ✅ ¡Catálogo listo!                          │
│                                              │
│ 📄 catalogo-shopify-2025-12-16.pdf           │
│    47 productos • 25 páginas • 8.4 MB        │
│                                              │
│    [⬇️ Descargar PDF]    [👁️ Vista previa]  │
│                                              │
│ Acciones:                                    │
│ • 🔄 Regenerar con cambios                   │
│ • 📧 Enviar por email                        │
│ • 🔗 Compartir link                          │
│                                              │
│    [← Crear otro catálogo]                  │
└─────────────────────────────────────────────┘
```

---

### **FLUJO B: CSV + IMÁGENES (Caso complejo - requiere asistencia)**

```
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│  Home    │ →│ Upload   │ →│ Match    │ →│ Preview  │ →│ Download │
│          │   │ Files    │   │ Images   │   │ Catalog  │   │   PDF    │
└──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘
```

**Paso 1: Sección de Upload**
```
┌─────────────────────────────────────────────┐
│ 📊 CSV + Imágenes                            │
│                                              │
│ Paso 1 de 3: Sube tus archivos               │
│ ▓▓▓▓▓▓░░░░░░░░░░░░ 33%                       │
│                                              │
│ 1️⃣ Archivo de productos (CSV o Excel)        │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │  ⬆️ Arrastra aquí o haz click            │ │
│ │                                          │ │
│ │  Formato requerido:                      │ │
│ │  • Columna "nombre" o "title"            │ │
│ │  • Columna "precio" o "price"            │ │
│ │  • Columna "sku" o "referencia" (opc)    │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ 📥 [Descargar plantilla de ejemplo]          │
│                                              │
│ 2️⃣ Imágenes de productos (ZIP o múltiples)   │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │  ⬆️ Arrastra imágenes aquí               │ │
│ │                                          │ │
│ │  Formatos: JPG, PNG, WebP                │ │
│ │  Tamaño máx: 10MB por imagen             │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│      [Cancelar]         [Continuar →]       │
└─────────────────────────────────────────────┘
```

**Paso 2: Matching Inteligente (CLAVE UX)**
```
┌─────────────────────────────────────────────┐
│ 🔗 Asignar imágenes a productos              │
│                                              │
│ Paso 2 de 3: Revisión automática             │
│ ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░ 66%                       │
│                                              │
│ ✅ Asignadas automáticamente: 23 de 30       │
│ ⚠️  Requieren tu atención: 7                 │
│                                              │
│ ┌─────────────────────────────────────────┐ │
│ │ ✓ Producto: Camisa Azul                 │ │
│ │   → camisa-azul.jpg                     │ │
│ │   [📷 Cambiar imagen]                    │ │
│ ├─────────────────────────────────────────┤ │
│ │ ⚠️ Producto: Pantalón Gris               │ │
│ │   → Sin imagen asignada                 │ │
│ │                                          │ │
│ │   Sugerencias:                           │ │
│ │   • pantalon-1.jpg (70% match)  [Usar]  │ │
│ │   • gray-pants.jpg (45% match)  [Usar]  │ │
│ │   • [Subir nueva imagen]                │ │
│ │   • [Dejar sin imagen]                  │ │
│ └─────────────────────────────────────────┘ │
│                                              │
│ 📋 Imágenes sin asignar (5):                 │
│    random-1.jpg, IMG_2024.jpg...             │
│    [Ver todas]                               │
│                                              │
│      [← Volver]         [Generar PDF →]     │
└─────────────────────────────────────────────┘
```

---

## 4. 🔬 EVALUACIÓN TÉCNICA

### **OPCIÓN 3: CSV + IMÁGENES + MATCHING**

#### ✅ **Viabilidad técnica: ALTA**

**Algoritmo propuesto:**

```typescript
// Estrategia de matching en orden de prioridad:

1. Match exacto por SKU/referencia
   producto.sku === imagen.nombre (sin extensión)

2. Match por similitud de nombre (Levenshtein distance)
   similarity("Camisa Azul", "camisa-azul.jpg") > 80%

3. Match por palabras clave
   producto.nombre.includes(palabra) && imagen.includes(palabra)

4. Extracción de números/códigos
   producto.ref = "P-123" → imagen = "123-front.jpg"

5. Fallback: Sugerencias ordenadas por score
```

**Librerías recomendadas:**
- `string-similarity` - Comparación de strings
- `fuse.js` - Fuzzy search
- `sharp` - Procesamiento de imágenes
- `exceljs` o `papaparse` - Lectura CSV/Excel

**Implementación paso a paso:**

```typescript
// app/lib/matching/image-matcher.ts

interface MatchResult {
  productId: string
  productName: string
  assignedImage: string | null
  suggestions: ImageSuggestion[]
  confidence: 'high' | 'medium' | 'low' | 'none'
}

interface ImageSuggestion {
  filename: string
  score: number
  reason: string
}

export class ImageMatcher {
  async matchImagesToProducts(
    products: Product[],
    images: UploadedImage[]
  ): Promise<MatchResult[]> {
    // 1. Normalizar nombres
    // 2. Aplicar estrategias de matching
    // 3. Calcular scores
    // 4. Retornar resultados ordenados
  }
}
```

**Riesgos:**
- ❌ Nombres de imágenes inconsistentes (IMG_001.jpg)
- ❌ Múltiples imágenes por producto (variantes)
- ❌ Tamaño de archivos grandes (timeout en upload)

**Mitigación:**
- ✅ Tutorial previo explicando nomenclatura recomendada
- ✅ Permitir asignación manual siempre
- ✅ Upload chunked con progress bar
- ✅ Límite de 100 productos en MVP

---

### **OPCIÓN 4: CSV + GENERACIÓN DE IMÁGENES CON IA**

#### ⚠️ **Viabilidad técnica: MEDIA-ALTA (con limitaciones)**

**Modelos disponibles:**

| Modelo | Calidad | Costo (por imagen) | Velocidad | Comercial OK |
|--------|---------|-------------------|-----------|--------------|
| **DALL-E 3** (OpenAI) | ⭐⭐⭐⭐⭐ | $0.040-$0.080 | 10-30s | ✅ Sí |
| **Midjourney** (API no oficial) | ⭐⭐⭐⭐⭐ | $0.01-$0.04 | 60s | ⚠️ ToS gris |
| **Stable Diffusion** (Replicate) | ⭐⭐⭐⭐ | $0.001-$0.01 | 5-15s | ✅ Sí |
| **Imagen 3** (Google) | ⭐⭐⭐⭐⭐ | $0.04 | 15s | ✅ Sí |
| **Flux Pro** (Black Forest Labs) | ⭐⭐⭐⭐⭐ | $0.055 | 10s | ✅ Sí |

**Recomendación MVP: DALL-E 3 vía OpenAI API**

**Razones:**
- ✅ API oficial y estable
- ✅ Términos comerciales claros
- ✅ Buena calidad consistente
- ✅ Documentación excelente
- ✅ Rate limits razonables

**Implementación:**

```typescript
// app/lib/ai/image-generator.ts

import OpenAI from 'openai'

export class AIImageGenerator {
  private openai: OpenAI

  async generateProductImage(
    productName: string,
    category?: string,
    description?: string
  ): Promise<string> {

    const prompt = this.buildPrompt(productName, category, description)

    const response = await this.openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      size: "1024x1024",
      quality: "standard", // o "hd" (+$0.040)
      n: 1,
    })

    return response.data[0].url
  }

  private buildPrompt(name: string, category?: string, desc?: string): string {
    return `
      Product photography of ${name}.
      ${category ? `Category: ${category}.` : ''}
      ${desc ? `Description: ${desc}.` : ''}

      Style: Professional e-commerce product photo.
      Background: Pure white (#FFFFFF).
      Lighting: Studio lighting, soft shadows.
      Composition: Centered, front view.
      Quality: High resolution, sharp focus.

      No text, no watermarks, no branding.
    `.trim()
  }
}
```

**Costos estimados (catálogo de 50 productos):**

```
Escenario A: DALL-E 3 Standard
50 imágenes × $0.040 = $2.00 USD

Escenario B: DALL-E 3 HD
50 imágenes × $0.080 = $4.00 USD

Escenario C: Stable Diffusion (Replicate)
50 imágenes × $0.005 = $0.25 USD

Margen sugerido: 5-10x costo
Precio al usuario: $10-20 por catálogo
```

**Riesgos y limitaciones:**

❌ **Calidad inconsistente**
- La IA puede interpretar mal productos técnicos
- Variaciones de estilo entre imágenes
- Productos muy específicos pueden salir genéricos

❌ **Limitaciones legales**
- No puede generar productos de marcas registradas
- Restricciones con medicamentos, armas, etc.

❌ **Velocidad**
- 50 productos × 15 seg/imagen = 12.5 minutos
- Requiere procesamiento asíncrono + cola

❌ **Costo variable**
- Si usuario regenera múltiples veces, costos se disparan
- Necesitas límite de regeneraciones

**Mitigación:**

✅ **Preview antes de generar**
- Mostrar 3 productos de ejemplo gratis
- Usuario aprueba antes de generar las 50

✅ **Sistema de créditos**
- Usuario compra paquetes de créditos
- 1 crédito = 1 imagen generada
- Planes: 10, 50, 100, 500 créditos

✅ **Queue system con Bull/Inngest**
- Procesar en background
- Notificar cuando termine
- Permitir cancelación

✅ **Fallbacks**
- Si generación falla, usar placeholder genérico
- Permitir upload manual posterior

---

## 5. 🎨 RECOMENDACIONES UI/UX CONCRETAS

### **A. Componentes clave a implementar**

#### 1️⃣ **Source Selector (Home principal)**
```tsx
<SourceSelector
  title="¿De dónde vienen tus productos?"
  options={[
    {
      id: 'shopify',
      label: 'Shopify',
      icon: ShoppingBagIcon,
      badge: 'Más popular',
      description: 'Conecta tu tienda en 2 minutos',
      setupTime: '2 min',
      difficulty: 'easy'
    },
    {
      id: 'woocommerce',
      label: 'WooCommerce',
      icon: WordpressIcon,
      description: 'Para tiendas WordPress',
      setupTime: '3 min',
      difficulty: 'easy'
    },
    {
      id: 'csv-images',
      label: 'CSV + Imágenes',
      icon: FileUpIcon,
      description: 'Sube tus archivos',
      setupTime: '5 min',
      difficulty: 'medium'
    },
    {
      id: 'csv-ai',
      label: 'CSV + IA',
      icon: SparklesIcon,
      badge: 'Beta',
      description: 'La IA genera las imágenes',
      setupTime: '10 min',
      difficulty: 'medium',
      isPremium: true
    }
  ]}
  onSelect={handleSourceSelect}
/>
```

#### 2️⃣ **Step Wizard (Flujo guiado)**
```tsx
<Wizard
  steps={[
    { id: 'source', label: 'Fuente', icon: DatabaseIcon },
    { id: 'connect', label: 'Conectar', icon: PlugIcon },
    { id: 'preview', label: 'Revisar', icon: EyeIcon },
    { id: 'generate', label: 'Generar', icon: FileTextIcon }
  ]}
  currentStep={currentStep}
  onStepClick={handleStepChange}
  allowSkip={false}
/>
```

#### 3️⃣ **Image Matcher UI**
```tsx
<ImageMatchReview
  matches={[
    {
      product: { id: '1', name: 'Camisa Azul', sku: 'CAM-001' },
      assignedImage: 'camisa-azul.jpg',
      confidence: 'high',
      suggestions: []
    },
    {
      product: { id: '2', name: 'Pantalón Gris', sku: 'PAN-002' },
      assignedImage: null,
      confidence: 'none',
      suggestions: [
        { filename: 'pantalon-1.jpg', score: 0.7, reason: 'Nombre similar' },
        { filename: 'gray-pants.jpg', score: 0.45, reason: 'Palabra clave' }
      ]
    }
  ]}
  unmatchedImages={['random-1.jpg', 'IMG_2024.jpg']}
  onAssignImage={handleAssign}
  onUploadNew={handleUploadNew}
/>
```

#### 4️⃣ **PDF Generation Progress**
```tsx
<GenerationProgress
  status="processing"
  steps={[
    { label: 'Productos procesados', status: 'completed' },
    { label: 'Imágenes optimizadas', status: 'completed' },
    { label: 'Generando PDF', status: 'processing', progress: 75 },
    { label: 'Finalizando', status: 'pending' }
  ]}
  estimatedTime={30}
  onCancel={handleCancel}
/>
```

#### 5️⃣ **Empty States**
```tsx
<EmptyState
  icon={FileTextIcon}
  title="Aún no tienes catálogos"
  description="Crea tu primer catálogo en menos de 5 minutos"
  steps={[
    'Conecta tu fuente de productos',
    'Personaliza el diseño (opcional)',
    'Genera y descarga tu PDF'
  ]}
  primaryAction={{
    label: 'Crear mi primer catálogo',
    onClick: handleCreate
  }}
  secondaryAction={{
    label: 'Ver tutorial',
    onClick: handleTutorial
  }}
/>
```

---

### **B. Mejores prácticas de microcopys**

❌ **Evitar:**
- "Configurar credenciales API"
- "Ingresar Consumer Key"
- "Webhook endpoint"

✅ **Usar:**
- "Conectar tu tienda"
- "Código de acceso" (con tooltip explicativo)
- "Configuración automática"

**Ejemplos concretos:**

```tsx
// Malo
<Input label="WooCommerce Consumer Key" />

// Bueno
<Input
  label="Código de acceso de WooCommerce"
  helper="Lo encuentras en: WP Admin → WooCommerce → Settings → Advanced → REST API"
  helpLink="/docs/woocommerce-setup"
/>
```

---

### **C. Sistema de feedback visual**

**Estados de carga:**
```tsx
// Skeleton loading mientras carga productos
<ProductGridSkeleton count={6} />

// Progress bar con pasos descriptivos
<ProgressBar
  steps={['Conectando', 'Sincronizando', 'Procesando']}
  current={1}
/>

// Animated success state
<SuccessAnimation
  message="¡47 productos encontrados!"
  confetti
/>
```

**Mensajes de error amigables:**
```tsx
// Malo
"Error 401: Unauthorized access to Shopify API"

// Bueno
<ErrorMessage
  title="No pudimos conectar con tu tienda"
  message="Verifica que tu código de acceso sea correcto"
  actions={[
    { label: 'Revisar código', onClick: handleEdit },
    { label: 'Ver guía', onClick: handleHelp }
  ]}
/>
```

---

### **D. Responsive y accesibilidad**

```tsx
// Mobile-first wizard
<div className="
  grid grid-cols-1 gap-4
  md:grid-cols-2
  lg:grid-cols-4
">
  {sources.map(source => (
    <SourceCard key={source.id} {...source} />
  ))}
</div>

// Keyboard navigation
<Dialog
  onOpenAutoFocus={(e) => focusFirstInput(e)}
  onCloseAutoFocus={(e) => focusReturn(e)}
>
  <form onSubmit={handleSubmit}>
    <Input autoFocus />
    <Button type="submit">Continuar</Button>
  </form>
</Dialog>

// ARIA labels
<button
  aria-label="Conectar tienda Shopify"
  aria-describedby="shopify-description"
>
  <ShopifyIcon />
  <span id="shopify-description">
    Setup en 2 minutos, sin código requerido
  </span>
</button>
```

---

## 6. 🚀 MEJORAS POST-MVP

### **Fase 2 (1-2 meses):**

1. **Templates de catálogo personalizables**
   - Múltiples diseños (minimalista, lujo, moderno)
   - Editor visual drag & drop
   - Paletas de colores predefinidas

2. **Integraciones adicionales**
   - BigCommerce
   - Magento
   - PrestaShop
   - API genérica (REST/GraphQL)

3. **Bulk operations**
   - Generar múltiples catálogos simultáneamente
   - Programar regeneración automática
   - Webhooks para auto-sincronización

4. **Analytics**
   - Tracking de vistas/descargas de PDFs
   - A/B testing de diseños
   - Productos más populares

### **Fase 3 (3-6 meses):**

5. **Colaboración en equipo**
   - Múltiples usuarios por cuenta
   - Roles y permisos
   - Comentarios en catálogos

6. **Marketplace de templates**
   - Templates premium de diseñadores
   - Revenue share model
   - Rating y reviews

7. **Export adicionales**
   - PowerPoint/Google Slides
   - HTML interactivo
   - Flipbook embebible

8. **White label**
   - Custom branding
   - Dominio personalizado
   - Eliminación de watermarks

---

## 📊 PRIORIZACIÓN SUGERIDA (MVP)

### **MUST HAVE (Semana 1-2):**
✅ Reestructuración del Home con Source Selector
✅ Wizard paso a paso para Shopify/WooCommerce
✅ Preview de productos antes de generar
✅ Empty states y onboarding
✅ Estados de carga mejorados

### **SHOULD HAVE (Semana 3-4):**
✅ CSV + Imágenes con matching básico
✅ Tutorial interactivo (primeros pasos)
✅ Gestión mejorada de catálogos previos
✅ Descarga directa sin redirecciones

### **NICE TO HAVE (Mes 2):**
⚠️ CSV + IA (Beta, pago premium)
⚠️ Personalización de diseño
⚠️ Compartir catálogos por link

### **OUT OF SCOPE (Post-MVP):**
❌ Editor visual de templates
❌ Colaboración en equipo
❌ Integraciones adicionales

---

## ✅ PLAN DE EJECUCIÓN PROPUESTO

```
SPRINT 1 (Semana 1):
├─ Diseñar nuevo Home (wireframes → mockups)
├─ Implementar Source Selector
├─ Crear Wizard component reutilizable
└─ Mejorar empty states

SPRINT 2 (Semana 2):
├─ Refactorizar flujo Shopify con wizard
├─ Añadir preview de productos
├─ Implementar estados de carga
└─ Testing UX con 5 usuarios

SPRINT 3 (Semana 3):
├─ Desarrollar CSV + Imágenes upload
├─ Implementar algoritmo de matching
├─ UI de revisión/asignación manual
└─ Testing con archivos reales

SPRINT 4 (Semana 4):
├─ Integración OpenAI para IA (Beta)
├─ Sistema de créditos básico
├─ Tutorial interactivo
└─ Pulido y bug fixes
```

---

## 🎯 MÉTRICAS DE ÉXITO

**UX Metrics:**
- ⏱️ Time to First Catalog < 5 minutos
- 📊 Task Success Rate > 90%
- 😊 User Satisfaction Score (SUS) > 75
- 🔄 Return Rate (usuarios que crean 2+ catálogos) > 60%

**Technical Metrics:**
- ⚡ PDF Generation Time < 60 segundos (50 productos)
- 🎯 Image Matching Accuracy > 80%
- 💾 Upload Success Rate > 95%
- 🐛 Error Rate < 5%

---

## 📝 PRÓXIMOS PASOS

1. **Aprobar este plan** y definir prioridades ajustadas a tu timeline
2. **Crear diseños de alta fidelidad** (Figma) del nuevo Home
3. **Desarrollar prototype clickeable** para testing
4. **Implementar por sprints** con revisiones cada semana
5. **Testing con usuarios reales** en cada fase

**¿Aprobamos el plan y comenzamos con el Sprint 1?**
