# Integración con WooCommerce API

Esta aplicación soporta dos métodos para scrapear productos de WooCommerce:

## 🔑 Opción 1: API REST de WooCommerce (Recomendado)

### Ventajas:
- ✅ Más rápido y confiable
- ✅ Datos estructurados y completos
- ✅ No depende del tema de la tienda
- ✅ Puede obtener hasta 100 productos por página
- ✅ Acceso a todos los detalles del producto

### Cómo obtener credenciales:

#### Si eres dueño de la tienda:

1. **Accede al panel de administración de WordPress**
   - Ve a `tu-tienda.com/wp-admin`

2. **Navega a WooCommerce → Ajustes**
   - Clic en la pestaña "Avanzado"
   - Clic en "API REST"

3. **Crea una nueva clave API**
   - Clic en "Añadir clave"
   - **Descripción**: "Product Scraper" (o cualquier nombre descriptivo)
   - **Usuario**: Selecciona tu usuario administrador
   - **Permisos**: Selecciona "Lectura" (Read)
   - Clic en "Generar clave API"

4. **Copia las credenciales generadas**
   - **Consumer key**: Empieza con `ck_`
   - **Consumer secret**: Empieza con `cs_`

   ⚠️ **IMPORTANTE**: Guárdalas inmediatamente, no se mostrarán de nuevo

5. **Ingresa las credenciales en la aplicación**
   - Pega el Consumer Key
   - Pega el Consumer Secret
   - Haz clic en "Scrapear"

#### Si no tienes acceso al panel de administración:

Solicita las credenciales al dueño de la tienda con permisos de **solo lectura**.

---

## 🌐 Opción 2: Scraping HTML (Fallback automático)

### Ventajas:
- ✅ No requiere credenciales
- ✅ Funciona en cualquier tienda WooCommerce pública
- ✅ Automático si no ingresas credenciales

### Limitaciones:
- ⚠️ Más lento
- ⚠️ Depende del HTML/CSS del tema
- ⚠️ Puede fallar si el tema tiene estructura custom
- ⚠️ Limitado a productos visibles en la página

---

## 🔄 Funcionamiento Híbrido

La aplicación usa **Strategy Pattern** para elegir automáticamente:

1. **Si ingresas credenciales** → Intenta usar API REST
2. **Si la API falla o no hay credenciales** → Usa scraping HTML automáticamente

```
Usuario ingresa URL
       ↓
¿Hay credenciales?
       ↓
   Sí → Intenta API REST
       ↓
   ¿API funciona?
       ↓
   No → Fallback a HTML
       ↓
   Muestra productos
```

---

## 📝 Ejemplos de uso:

### Ejemplo 1: Con API (mejor experiencia)
```
URL: https://tu-tienda.com
Consumer Key: ck_1234567890abcdef
Consumer Secret: cs_1234567890abcdef

Resultado: ✅ 150 productos en 3 segundos
```

### Ejemplo 2: Sin credenciales (automático)
```
URL: https://tu-tienda.com
[Sin credenciales]

Resultado: ✅ 50 productos en 15 segundos (HTML scraping)
```

---

## 🔒 Seguridad

- Las credenciales **NO se almacenan** en ningún lugar
- Solo se usan para la petición actual
- Se envían mediante HTTPS
- Usa autenticación Basic Auth estándar de WooCommerce

---

## ❓ Troubleshooting

### "Credenciales inválidas"
- Verifica que copiaste correctamente el Consumer Key y Secret
- Asegúrate de que la clave tenga permisos de "Lectura"
- Verifica que la clave no haya expirado

### "La API no está disponible"
- La tienda puede tener la API REST deshabilitada
- La app usará scraping HTML automáticamente

### "No se encontraron productos"
- Verifica que la URL sea correcta
- Intenta agregando `/shop/` o `/tienda/` al final
- Verifica que la tienda tenga productos publicados

---

## 🏗️ Arquitectura (SOLID + Clean Code)

```
WooCommerceScraper (Hybrid)
    ├── WooCommerceApiScraper (API REST)
    │   └── Usa Consumer Key/Secret
    └── WooCommerceHtmlScraper (HTML parsing)
        └── Usa Cheerio para parsear HTML
```

- **Strategy Pattern**: Cambia entre API y HTML dinámicamente
- **Factory Pattern**: Crea el scraper apropiado con credenciales
- **Single Responsibility**: Cada scraper hace una sola cosa
- **Open/Closed**: Fácil agregar nuevos scrapers
