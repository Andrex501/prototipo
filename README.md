# SmartInventory Pro - Sistema de Gestión Retail y Punto de Venta (POS)

**SmartInventory Pro** es una solución integral y funcional diseñada para la gestión operativa, control de inventarios, facturación rápida y analítica de datos en PYMES del sector retail (supermercados, tiendas de conveniencia, minimarkets y droguerías).

---

## 🚀 Características Principales y Arquitectura

1. **Arquitectura 100% Client-Side:**
   - Desarrollado exclusivamente con **HTML5 semántico, Tailwind CSS (CDN) y JavaScript Vanilla modular**.
   - No requiere Node.js, compiladores ni base de datos local para su ejecución inmediata: puede ejecutarse directamente abriendo `index.html` en cualquier navegador web o desplegarse estáticamente en **Netlify, Vercel o GitHub Pages**.
   - **Persistencia en LocalStorage:** Guarda automáticamente catálogo de productos, existencias en tiempo real, transacciones de venta y perfiles de usuario.
   - **Semilla de datos inicial (Seed Data):** Precarga automática de 10 productos coherentes con umbrales de alerta (crítico, stock bajo y agotado) y ventas históricas para contar con métricas visibles desde el primer instante.

2. **Control de Acceso Basado en Roles (RBAC):**
   - **Administrador:** Acceso completo a Dashboard de Analítica, Inventario (CRUD total), Punto de Venta (POS) y Auditoría de Ventas.
   - **Cajero:** Interfaz simplificada y restringida únicamente al Punto de Venta (POS) y Registro de Ventas para garantizar máxima agilidad y seguridad operativa en caja.

3. **Dashboard de Analítica & Alertas Tempranas:**
   - KPIs en tiempo real: Ingresos del día, contador de ventas/tickets, unidades globales en almacén y alertas críticas.
   - Tabla interactiva de **Alertas de Reabastecimiento**: lista productos cuyo stock es menor o igual al umbral mínimo, permitiendo reabastecimiento rápido de 10 unidades con un solo clic.

4. **Gestión de Inventario (CRUD Completo):**
   - Tabla dinámica con SKU, Nombre, Categoría, Precio de Venta, Stock Actual, Stock Mínimo y Estado (Óptimo, Por Agotarse, Agotado).
   - Filtros instantáneos por texto (búsqueda predictiva), por categoría y por estado de stock.
   - Modales para Crear, Editar y Eliminar productos.
   - Botón de reabastecimiento rápido (+5 unidades).

5. **Punto de Venta (POS) de Alto Rendimiento:**
   - Panel izquierdo con grid visual de productos, buscador rápido por SKU/nombre y filtros por chips de categorías.
   - Validación reactiva de inventario: impide vender más existencias de las disponibles físicamente.
   - Panel derecho con ticket en tiempo real: incremento/decremento de cantidades, cálculo de Subtotal, discriminación de IVA (19%) y Total.
   - Pasarela de cobro multimetodológica: Efectivo (con cálculo automático de cambio/vueltos), Tarjeta y Transferencia.
   - Descuento inmediato de stock físico al confirmar la venta.
   - Ticket de venta digital con formato de impresora térmica, listo para imprimir con `Ctrl + P` o ventana de diálogo nativa.

6. **Auditoría y Registro de Ventas:**
   - Historial detallado de transacciones con identificador único de ticket (`#VTA-XXXX`), fecha, hora, cajero responsable, desglose tributario y botón para reimprimir el ticket en cualquier momento.

---

## 📁 Estructura del Proyecto

```text
smartinventory-pro/
├── index.html            # Interfaz de usuario (Single Page Application responsive)
├── app.js                # Lógica de negocio modularizada en JavaScript Vanilla
├── database/
│   └── schema.sql        # Modelo relacional normalizado para MySQL (3FN)
└── README.md             # Documentación técnica y guía de pruebas
```

---

## 🛠️ Guía de Ejecución Rápida

### Opción 1: Ejecución Directa en el Navegador (Sin dependencias)
1. Dirígete a la carpeta del proyecto.
2. Haz doble clic sobre el archivo `index.html` (o clic derecho > *Abrir con Google Chrome / Microsoft Edge / Firefox*).
3. ¡Listo! La aplicación detectará automáticamente si es la primera carga y configurará el catálogo de prueba.

### Opción 2: Servidor Local Ligero (Opcional)
Si deseas ejecutarlo mediante un servidor HTTP local en PowerShell o consola:
```powershell
# Con Python
python -m http.server 3000

# O con npx serve
npx serve .
```
Luego abre `http://localhost:3000` en tu navegador.

---

## 📸 Guía para Capturas y Demostración del Flujo Completo

Para el informe académico o entrega técnica, sigue estos pasos para registrar las evidencias:

1. **Dashboard y Métricas:**
   - Inicia como `Administrador`.
   - Observa las 4 tarjetas superiores con ingresos y alertas.
   - En la tabla de alertas tempranas, haz clic en el botón `+10 Uds` de un producto agotado (ej. *Chocolate de Mesa*) para ver cómo se actualiza en vivo.

2. **Control de Inventario (CRUD):**
   - Pestaña **Inventario**.
   - Haz clic en `Nuevo Producto` y registra un artículo de prueba.
   - Edita el precio de un producto existente y observa la actualización instantánea en el badge de estado.

3. **Flujo de Venta en el POS:**
   - Pestaña **Punto de Venta (POS)**.
   - Filtra por la categoría `Alimentos` o busca "Café".
   - Haz clic sobre el producto para agregarlo al ticket. Aumenta la cantidad a 2.
   - Verifica el cálculo automático del Subtotal, IVA (19%) y Total.
   - Haz clic en **Cobrar / Registrar Venta**.
   - Selecciona método `Efectivo`, ingresa el monto pagado por el cliente y observa el cálculo del cambio.
   - Presiona **Completar e Imprimir** para ver el ticket térmico generado.

4. **Verificación de Auditoría y Descuento de Stock:**
   - Dirígete a la pestaña **Registro de Ventas** para evidenciar la nueva transacción registrada en la tabla.
   - Regresa a la pestaña **Inventario** y comprueba que las unidades vendidas fueron descontadas con total exactitud.

5. **Prueba de Roles (RBAC):**
   - En la barra superior, cambia el selector de rol a `Cajero (Solo POS)`.
   - Comprueba la aparición del banner de aviso y cómo el sistema restringe las operaciones administrativas, permitiendo únicamente el proceso de caja.

