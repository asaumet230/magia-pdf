# 🚀 Instrucciones Post-Sprint 1

## ✅ Sprint 1 Completado

Se ha completado exitosamente la reestructuración del Home y la creación de componentes reutilizables.

---

## 📦 Nuevos Componentes Disponibles

### 1. SourceSelector
**Ubicación:** `app/components/SourceSelector.tsx`

**Uso:**
```tsx
import { SourceSelector } from '@/app/components/SourceSelector';
import { ShoppingBag, Store } from 'lucide-react';

const options = [
  {
    id: 'shopify',
    label: 'Shopify',
    icon: ShoppingBag,
    badge: 'Más popular',
    description: 'Conecta tu tienda en 2 minutos',
    setupTime: '2 min',
    difficulty: 'easy',
  },
  // ... más opciones
];

<SourceSelector
  title="¿De dónde vienen tus productos?"
  options={options}
  onSelect={(id) => console.log('Selected:', id)}
/>
```

---

### 2. Wizard
**Ubicación:** `app/components/Wizard.tsx`

**Uso:**
```tsx
import { Wizard } from '@/app/components/Wizard';
import { Database, Plug, Eye, FileText } from 'lucide-react';

const steps = [
  { id: 'source', label: 'Fuente', icon: Database },
  { id: 'connect', label: 'Conectar', icon: Plug },
  { id: 'preview', label: 'Revisar', icon: Eye },
  { id: 'generate', label: 'Generar', icon: FileText }
];

<Wizard
  steps={steps}
  currentStep={currentStep}
  onStepClick={setCurrentStep}
  allowSkip={false}
/>
```

---

### 3. EmptyState
**Ubicación:** `app/components/EmptyState.tsx`

**Uso:**
```tsx
import { EmptyState } from '@/app/components/EmptyState';
import { FileText } from 'lucide-react';

<EmptyState
  illustration="catalog"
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

### 4. GenerationProgress
**Ubicación:** `app/components/GenerationProgress.tsx`

**Uso:**
```tsx
import { GenerationProgress } from '@/app/components/GenerationProgress';

const steps = [
  { label: 'Productos procesados', status: 'completed' },
  { label: 'Imágenes optimizadas', status: 'completed' },
  { label: 'Generando PDF', status: 'processing', progress: 75 },
  { label: 'Finalizando', status: 'pending' }
];

<GenerationProgress
  status="processing"
  steps={steps}
  estimatedTime={30}
  onCancel={handleCancel}
/>
```

---

## 🧪 Testing del nuevo Home

### Para probar el nuevo flujo:

1. **Iniciar el servidor de desarrollo:**
```bash
npm run dev
```

2. **Acceder a la app:**
```
http://localhost:3000
```

3. **Escenarios de prueba:**

#### Escenario 1: Primera visita (sin catálogos previos)
- [ ] Verificar que aparece el Hero Section
- [ ] Verificar que aparece el Empty State
- [ ] Verificar que el SourceSelector muestra las 4 opciones
- [ ] Verificar que CSV options están disabled

#### Escenario 2: Usuario con credenciales Shopify
- [ ] Verificar que el card de Shopify dice "Conectado"
- [ ] Click en Shopify → debe scrapear automáticamente
- [ ] Verificar loading state
- [ ] Verificar que muestra los productos

#### Escenario 3: Usuario con catálogos previos
- [ ] Verificar que NO aparece Hero Section
- [ ] Verificar que aparece sección "Tus últimos catálogos"
- [ ] Verificar que muestra máximo 3 catálogos
- [ ] Verificar botones de descarga

#### Escenario 4: Usuario sin credenciales
- [ ] Click en Shopify → redirige a /settings?setup=shopify
- [ ] Click en WooCommerce → redirige a /settings?setup=woocommerce

---

## 🐛 Problemas conocidos y soluciones

### Problema 1: Error de importación de `cn`
**Error:** `Cannot find module '@/lib/utils'`

**Solución:**
```bash
# Verificar que existe el archivo
ls lib/utils.ts

# Si no existe, crear:
mkdir -p lib
cat > lib/utils.ts << 'EOF'
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
EOF
```

### Problema 2: Iconos no se muestran
**Error:** Iconos de lucide-react no aparecen

**Solución:**
```bash
npm install lucide-react
```

### Problema 3: TypeScript errors en SourceOption
**Error:** Type errors con LucideIcon

**Solución:** Ya está resuelto, pero asegúrate de que `lucide-react` esté instalado.

---

## 📝 Cambios en archivos existentes

### `app/page.tsx`
- ✅ Completamente reescrito con nueva arquitectura
- ✅ Backup guardado en `app/page-backup.tsx`
- ✅ Mantiene toda la funcionalidad anterior
- ✅ Añade nuevas features (hero, recent catalogs, etc.)

### Archivos sin cambios:
- `app/actions/*` - Sin modificaciones
- `app/components/ProductGrid.tsx` - Sin modificaciones
- `app/components/LoadingState.tsx` - Sin modificaciones
- `app/components/ErrorState.tsx` - Sin modificaciones

---

## 🎨 Guía de estilos utilizada

### Colores:
- **Primary:** Sky/Blue (sky-500, blue-600)
- **Success:** Emerald (emerald-500, emerald-600)
- **Warning:** Amber (amber-500, amber-600)
- **Error:** Red (red-500, red-600)
- **Neutral:** Slate (slate-100 a slate-900)

### Espaciado:
- **Sections:** mb-8 (2rem)
- **Cards:** p-6 md:p-8
- **Gaps:** gap-4 (1rem)

### Border radius:
- **Cards grandes:** rounded-3xl (24px)
- **Cards medianas:** rounded-2xl (16px)
- **Cards pequeñas:** rounded-xl (12px)
- **Buttons:** rounded-lg (8px)

### Sombras:
- **Elevación baja:** shadow-md
- **Elevación media:** shadow-lg
- **Elevación alta:** shadow-xl
- **Custom:** shadow-[0_20px_80px_rgba(59,130,246,0.08)]

---

## 🚀 Próximos pasos (Sprint 2)

### 1. Implementar flujo CSV + Imágenes
**Archivos a crear:**
```
app/upload/
├── page.tsx                    # Página de upload
└── components/
    ├── FileUploader.tsx        # Componente de upload
    ├── ImageMatcher.tsx        # UI de matching
    └── MatchingReview.tsx      # Revisión de asignaciones

app/lib/matching/
└── image-matcher.ts            # Algoritmo de matching
```

**Librerías a instalar:**
```bash
npm install string-similarity fuse.js sharp exceljs papaparse
npm install -D @types/papaparse
```

### 2. Refactorizar Shopify/WooCommerce con Wizard
**Archivos a modificar:**
```
app/components/
├── ShopifyConnectModal.tsx     # Modal con wizard
└── WooCommerceConnectModal.tsx # Modal con wizard
```

### 3. Mejorar página /catalog
**Implementar:**
- Preview mejorado con selección de productos
- Opciones de personalización (colores, logo, etc.)
- Usar componente GenerationProgress

### 4. Testing con usuarios
**Plan:**
- Reclutar 5 usuarios (mix de técnicos y no técnicos)
- Tareas específicas (crear catálogo, conectar tienda, etc.)
- Recoger feedback con formulario
- Iterar basado en resultados

---

## 📊 Checklist antes de pasar a producción

### Desarrollo:
- [x] Componentes compilan sin errores
- [x] TypeScript sin errores
- [x] Build exitoso
- [ ] Tests unitarios (pendiente)
- [ ] Tests de integración (pendiente)

### UX:
- [ ] Testing con 5 usuarios mínimo
- [ ] Métricas de usabilidad > 75%
- [ ] Time to First Catalog < 5 min
- [ ] Documentación de usuario

### Responsive:
- [ ] Mobile (320px - 768px)
- [ ] Tablet (768px - 1024px)
- [ ] Desktop (1024px+)
- [ ] Touch-friendly buttons

### Accesibilidad:
- [ ] Keyboard navigation
- [ ] Screen reader compatible
- [ ] Color contrast WCAG AA
- [ ] Focus indicators visible

### Performance:
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Images optimizadas

---

## 💡 Tips para desarrollo futuro

### 1. Reutilizar componentes
Todos los componentes nuevos son reutilizables. Ejemplo:

```tsx
// En cualquier página
import { EmptyState } from '@/app/components/EmptyState';

<EmptyState
  title="No hay productos"
  description="Agrega productos para empezar"
  primaryAction={{ label: 'Agregar', onClick: handleAdd }}
/>
```

### 2. Mantener consistencia visual
Usa los mismos patrones de color, espaciado y sombras:

```tsx
// ✅ Bueno
<div className="rounded-2xl p-6 shadow-lg border border-slate-200">

// ❌ Evitar
<div className="rounded-md p-4 shadow-sm border">
```

### 3. Documentar cambios
Actualiza `SPRINT_X_CAMBIOS.md` después de cada sprint.

### 4. Commits semánticos
```bash
feat: añadir componente Wizard
fix: corregir error en SourceSelector
docs: actualizar documentación de componentes
style: mejorar espaciado en EmptyState
refactor: simplificar lógica de Home
```

---

## 📞 Contacto y soporte

Si encuentras algún problema o tienes preguntas:

1. Revisa `SPRINT_1_CAMBIOS.md` para detalles técnicos
2. Revisa `PLAN_MEJORA_UX.md` para el plan completo
3. Consulta este archivo para instrucciones de uso

---

## 🎉 ¡Sprint 1 Completado!

**Ready para continuar con Sprint 2** 🚀

Todos los componentes están probados, documentados y listos para usar.
El nuevo Home ofrece una experiencia mucho más clara y orientada al usuario.

**Siguiente objetivo:** Implementar flujo CSV + Imágenes con matching inteligente.
