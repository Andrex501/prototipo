/**
 * ==============================================================================
 * SmartInventory Pro - Capa de Servicios del Sistema (POO ES6+)
 * Archivo: src/services/ServiciosSistema.js
 *
 * Clases:
 * - GestorPersistencia
 * - GestorAuth
 * - GestorInventario
 * - ModuloPOS
 * - GeneradorReportes
 * ==============================================================================
 */

/**
 * Servicio encargado de la persistencia en LocalStorage y la carga de datos semilla.
 */
class GestorPersistencia {
  static KEYS = Object.freeze({
    PRODUCTOS: 'smartinv_poo_productos',
    VENTAS: 'smartinv_poo_ventas',
    KARDEX: 'smartinv_poo_kardex',
    USUARIOS: 'smartinv_poo_usuarios',
    SESION: 'smartinv_poo_sesion'
  });

  constructor() {
    this.inicializarDatosSemilla();
  }

  static crearUsuariosSemilla() {
    return [
      new Usuario({
        id: 'usr-admin',
        username: 'admin',
        password: 'admin123',
        nombreCompleto: 'Administrador General',
        rol: Usuario.ROLES.ADMIN
      }),
      new Usuario({
        id: 'usr-cajero',
        username: 'cajero',
        password: 'cajero123',
        nombreCompleto: 'Cajero Principal',
        rol: Usuario.ROLES.CAJERO
      })
    ];
  }

  static crearProductosSemilla() {
    return [
      new Producto({
        id: 'prod-001',
        sku: 'SKU-001',
        nombre: 'Café Colombiano Especial 500g',
        categoria: 'Alimentos',
        precio: 24500,
        stock: 18,
        stockMinimo: 6
      }),
      new Producto({
        id: 'prod-002',
        sku: 'SKU-002',
        nombre: 'Aceite de Oliva Extra Virgen 500ml',
        categoria: 'Despensa',
        precio: 32000,
        stock: 3,
        stockMinimo: 5
      }),
      new Producto({
        id: 'prod-003',
        sku: 'SKU-003',
        nombre: 'Arroz Diana Premium 1kg',
        categoria: 'Alimentos',
        precio: 4900,
        stock: 45,
        stockMinimo: 10
      }),
      new Producto({
        id: 'prod-004',
        sku: 'SKU-004',
        nombre: 'Leche Entera Alquería 1L',
        categoria: 'Lácteos',
        precio: 5200,
        stock: 2,
        stockMinimo: 8
      }),
      new Producto({
        id: 'prod-005',
        sku: 'SKU-005',
        nombre: 'Jabón Líquido Antibacterial 500ml',
        categoria: 'Aseo Personal',
        precio: 12900,
        stock: 14,
        stockMinimo: 5
      }),
      new Producto({
        id: 'prod-006',
        sku: 'SKU-006',
        nombre: 'Detergente en Polvo 2kg Multiuso',
        categoria: 'Aseo Hogar',
        precio: 27500,
        stock: 4,
        stockMinimo: 6
      }),
      new Producto({
        id: 'prod-007',
        sku: 'SKU-007',
        nombre: 'Chocolate de Mesa Tradicional 500g',
        categoria: 'Alimentos',
        precio: 8500,
        stock: 0,
        stockMinimo: 5
      }),
      new Producto({
        id: 'prod-008',
        sku: 'SKU-008',
        nombre: 'Papel Higiénico Familia 4 Rollos',
        categoria: 'Aseo Hogar',
        precio: 9800,
        stock: 22,
        stockMinimo: 8
      }),
      new Producto({
        id: 'prod-009',
        sku: 'SKU-009',
        nombre: 'Galletas ChocoChips Paquete Familiar',
        categoria: 'Snacks',
        precio: 6500,
        stock: 30,
        stockMinimo: 10
      }),
      new Producto({
        id: 'prod-010',
        sku: 'SKU-010',
        nombre: 'Atún en Lomitos con Aceite 160g',
        categoria: 'Enlatados',
        precio: 7900,
        stock: 5,
        stockMinimo: 8
      })
    ];
  }

  static crearVentasSemilla() {
    const ahora = Date.now();
    return [
      new Venta({
        id: 'vta-1001',
        fechaCreacion: new Date(ahora - 3600000 * 2).toISOString(),
        codigoTicket: 'VTA-1001',
        usuarioResponsable: 'Administrador General',
        metodoPago: 'EFECTIVO',
        items: [
          new ItemCarrito({
            productoId: 'prod-001',
            sku: 'SKU-001',
            nombre: 'Café Colombiano Especial 500g',
            categoria: 'Alimentos',
            precioUnitario: 24500,
            cantidad: 2
          }),
          new ItemCarrito({
            productoId: 'prod-003',
            sku: 'SKU-003',
            nombre: 'Arroz Diana Premium 1kg',
            categoria: 'Alimentos',
            precioUnitario: 4900,
            cantidad: 3
          })
        ],
        montoRecibido: 70000
      }),
      new Venta({
        id: 'vta-1002',
        fechaCreacion: new Date(ahora - 3600000).toISOString(),
        codigoTicket: 'VTA-1002',
        usuarioResponsable: 'Cajero Principal',
        metodoPago: 'TARJETA',
        items: [
          new ItemCarrito({
            productoId: 'prod-005',
            sku: 'SKU-005',
            nombre: 'Jabón Líquido Antibacterial 500ml',
            categoria: 'Aseo Personal',
            precioUnitario: 12900,
            cantidad: 1
          }),
          new ItemCarrito({
            productoId: 'prod-008',
            sku: 'SKU-008',
            nombre: 'Papel Higiénico Familia 4 Rollos',
            categoria: 'Aseo Hogar',
            precioUnitario: 9800,
            cantidad: 2
          })
        ]
      })
    ];
  }

  static crearKardexSemilla(productos) {
    const movimientos = [];
    const hace4Horas = new Date(Date.now() - 3600000 * 4).toISOString();

    productos.forEach((p, idx) => {
      if (p.stock > 0) {
        movimientos.push(new MovimientoStock({
          id: `mov-init-${idx + 1}`,
          fechaCreacion: hace4Horas,
          sku: p.sku,
          productoNombre: p.nombre,
          tipo: MovimientoStock.TIPOS.ENTRADA,
          cantidad: p.stock,
          usuarioResponsable: 'Administrador General',
          motivo: 'Inventario inicial de apertura',
          stockResultante: p.stock
        }));
      }
    });

    // Salidas correspondientes a las ventas semilla
    movimientos.unshift(
      new MovimientoStock({
        id: 'mov-sale-3',
        fechaCreacion: new Date(Date.now() - 3600000).toISOString(),
        sku: 'SKU-008',
        productoNombre: 'Papel Higiénico Familia 4 Rollos',
        tipo: MovimientoStock.TIPOS.SALIDA,
        cantidad: 2,
        usuarioResponsable: 'Cajero Principal',
        motivo: 'Venta POS #VTA-1002',
        stockResultante: 22
      }),
      new MovimientoStock({
        id: 'mov-sale-2',
        fechaCreacion: new Date(Date.now() - 3600000).toISOString(),
        sku: 'SKU-005',
        productoNombre: 'Jabón Líquido Antibacterial 500ml',
        tipo: MovimientoStock.TIPOS.SALIDA,
        cantidad: 1,
        usuarioResponsable: 'Cajero Principal',
        motivo: 'Venta POS #VTA-1002',
        stockResultante: 14
      }),
      new MovimientoStock({
        id: 'mov-sale-1',
        fechaCreacion: new Date(Date.now() - 3600000 * 2).toISOString(),
        sku: 'SKU-001',
        productoNombre: 'Café Colombiano Especial 500g',
        tipo: MovimientoStock.TIPOS.SALIDA,
        cantidad: 2,
        usuarioResponsable: 'Administrador General',
        motivo: 'Venta POS #VTA-1001',
        stockResultante: 18
      })
    );

    return movimientos;
  }

  inicializarDatosSemilla() {
    if (!localStorage.getItem(GestorPersistencia.KEYS.USUARIOS)) {
      const usuarios = GestorPersistencia.crearUsuariosSemilla();
      this.guardarColeccion(GestorPersistencia.KEYS.USUARIOS, usuarios);
    }

    if (!localStorage.getItem(GestorPersistencia.KEYS.PRODUCTOS)) {
      const productos = GestorPersistencia.crearProductosSemilla();
      this.guardarColeccion(GestorPersistencia.KEYS.PRODUCTOS, productos);

      if (!localStorage.getItem(GestorPersistencia.KEYS.KARDEX)) {
        const kardex = GestorPersistencia.crearKardexSemilla(productos);
        this.guardarColeccion(GestorPersistencia.KEYS.KARDEX, kardex);
      }
    }

    if (!localStorage.getItem(GestorPersistencia.KEYS.VENTAS)) {
      const ventas = GestorPersistencia.crearVentasSemilla();
      this.guardarColeccion(GestorPersistencia.KEYS.VENTAS, ventas);
    }

    if (!localStorage.getItem(GestorPersistencia.KEYS.KARDEX)) {
      this.guardarColeccion(GestorPersistencia.KEYS.KARDEX, []);
    }
  }

  /**
   * Guarda un arreglo de instancias de EntidadBase usando su método polimórfico serializar().
   */
  guardarColeccion(clave, entidades) {
    const planos = entidades.map(entidad =>
      typeof entidad.serializar === 'function' ? entidad.serializar() : entidad
    );
    localStorage.setItem(clave, JSON.stringify(planos));
  }

  leerColeccion(clave) {
    try {
      const raw = localStorage.getItem(clave);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error(`Error al leer ${clave} de LocalStorage:`, error);
      return [];
    }
  }

  obtenerUsuarios() {
    return this.leerColeccion(GestorPersistencia.KEYS.USUARIOS).map(u => new Usuario(u));
  }

  obtenerProductos() {
    return this.leerColeccion(GestorPersistencia.KEYS.PRODUCTOS).map(p => new Producto(p));
  }

  guardarProductos(productos) {
    this.guardarColeccion(GestorPersistencia.KEYS.PRODUCTOS, productos);
  }

  obtenerVentas() {
    return this.leerColeccion(GestorPersistencia.KEYS.VENTAS).map(v => new Venta(v));
  }

  guardarVentas(ventas) {
    this.guardarColeccion(GestorPersistencia.KEYS.VENTAS, ventas);
  }

  obtenerKardex() {
    return this.leerColeccion(GestorPersistencia.KEYS.KARDEX).map(m => new MovimientoStock(m));
  }

  guardarKardex(movimientos) {
    this.guardarColeccion(GestorPersistencia.KEYS.KARDEX, movimientos);
  }

  guardarSesion(usuario) {
    if (!usuario) {
      localStorage.removeItem(GestorPersistencia.KEYS.SESION);
      return;
    }
    localStorage.setItem(GestorPersistencia.KEYS.SESION, JSON.stringify(usuario.serializarSesion()));
  }

  obtenerSesion() {
    try {
      const raw = localStorage.getItem(GestorPersistencia.KEYS.SESION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  restablecerDemo() {
    const productos = GestorPersistencia.crearProductosSemilla();
    const ventas = GestorPersistencia.crearVentasSemilla();
    const kardex = GestorPersistencia.crearKardexSemilla(productos);
    this.guardarProductos(productos);
    this.guardarVentas(ventas);
    this.guardarKardex(kardex);
  }
}

/**
 * Servicio de autenticación y control de acceso por roles (RBAC).
 */
class GestorAuth {
  #persistencia;
  #usuarioActual;

  constructor(persistencia) {
    this.#persistencia = persistencia;
    this.#usuarioActual = this.#recuperarSesion();
  }

  #recuperarSesion() {
    const sesion = this.#persistencia.obtenerSesion();
    if (!sesion) return null;
    const usuarios = this.#persistencia.obtenerUsuarios();
    return usuarios.find(u => u.id === sesion.id || u.username === sesion.username) || null;
  }

  login(username, password) {
    const userLimpiado = String(username || '').trim().toLowerCase();
    const usuarios = this.#persistencia.obtenerUsuarios();
    const encontrado = usuarios.find(u => u.username === userLimpiado);

    if (!encontrado || !encontrado.autenticar(password)) {
      throw new Error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
    }

    this.#usuarioActual = encontrado;
    this.#persistencia.guardarSesion(encontrado);
    return encontrado;
  }

  logout() {
    this.#usuarioActual = null;
    this.#persistencia.guardarSesion(null);
  }

  obtenerUsuarioActual() {
    return this.#usuarioActual;
  }

  estaAutenticado() {
    return this.#usuarioActual !== null;
  }

  puedeAcceder(modulo) {
    if (!this.#usuarioActual) return false;
    return this.#usuarioActual.puedeAcceder(modulo);
  }
}

/**
 * Servicio para gestión del catálogo de productos y trazabilidad Kardex.
 */
class GestorInventario {
  #persistencia;

  constructor(persistencia) {
    this.#persistencia = persistencia;
  }

  listarProductos() {
    return this.#persistencia.obtenerProductos();
  }

  obtenerPorId(id) {
    return this.listarProductos().find(p => p.id === id) || null;
  }

  obtenerCategorias() {
    const categorias = new Set(this.listarProductos().map(p => p.categoria));
    return Array.from(categorias).sort();
  }

  filtrarProductos({ busqueda = '', categoria = 'ALL', estado = 'ALL' } = {}) {
    const term = String(busqueda).trim().toLowerCase();
    return this.listarProductos().filter(p => {
      const coincideTexto = !term ||
        p.nombre.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term);
      const coincideCat = categoria === 'ALL' || p.categoria === categoria;

      let coincideEstado = true;
      if (estado === 'LOW') {
        coincideEstado = p.requiereReabastecimiento();
      } else if (estado === 'OK') {
        coincideEstado = p.estadoStock() === 'Óptimo';
      } else if (estado === 'POR_AGOTARSE') {
        coincideEstado = p.estadoStock() === 'Por agotarse';
      } else if (estado === 'OUT') {
        coincideEstado = p.stock === 0;
      }

      return coincideTexto && coincideCat && coincideEstado;
    });
  }

  obtenerAlertasReabastecimiento() {
    return this.listarProductos()
      .filter(p => p.requiereReabastecimiento())
      .sort((a, b) => a.stock - b.stock);
  }

  crearProducto(datos, usuarioResponsable) {
    const productos = this.listarProductos();
    const skuNorm = String(datos.sku || '').trim().toUpperCase();

    if (productos.some(p => p.sku === skuNorm)) {
      throw new Error(`Ya existe un producto registrado con el código ${skuNorm}.`);
    }

    const nuevo = new Producto(datos);
    productos.push(nuevo);
    this.#persistencia.guardarProductos(productos);

    if (nuevo.stock > 0) {
      this.registrarMovimientoKardex({
        sku: nuevo.sku,
        productoNombre: nuevo.nombre,
        tipo: MovimientoStock.TIPOS.ENTRADA,
        cantidad: nuevo.stock,
        usuarioResponsable,
        motivo: 'Alta inicial de producto en catálogo',
        stockResultante: nuevo.stock
      });
    }

    return nuevo;
  }

  actualizarProducto(id, datos, usuarioResponsable) {
    const productos = this.listarProductos();
    const indice = productos.findIndex(p => p.id === id);
    if (indice === -1) {
      throw new Error('El producto que intentas editar no existe.');
    }

    const skuNorm = String(datos.sku || '').trim().toUpperCase();
    if (productos.some(p => p.sku === skuNorm && p.id !== id)) {
      throw new Error(`El SKU ${skuNorm} ya pertenece a otro producto.`);
    }

    const actual = productos[indice];
    const stockAnterior = actual.stock;

    // Validar y aplicar cambios usando los setters encapsulados de Producto
    actual.sku = datos.sku;
    actual.nombre = datos.nombre;
    actual.categoria = datos.categoria;
    actual.precio = datos.precio;
    actual.stock = datos.stock;
    actual.stockMinimo = datos.stockMinimo;

    this.#persistencia.guardarProductos(productos);

    const diferencia = actual.stock - stockAnterior;
    if (diferencia > 0) {
      this.registrarMovimientoKardex({
        sku: actual.sku,
        productoNombre: actual.nombre,
        tipo: MovimientoStock.TIPOS.ENTRADA,
        cantidad: diferencia,
        usuarioResponsable,
        motivo: 'Ajuste de inventario (incremento en edición)',
        stockResultante: actual.stock
      });
    } else if (diferencia < 0) {
      this.registrarMovimientoKardex({
        sku: actual.sku,
        productoNombre: actual.nombre,
        tipo: MovimientoStock.TIPOS.SALIDA,
        cantidad: Math.abs(diferencia),
        usuarioResponsable,
        motivo: 'Ajuste de inventario (reducción manual)',
        stockResultante: actual.stock
      });
    }

    return actual;
  }

  eliminarProducto(id) {
    const productos = this.listarProductos();
    const eliminado = productos.find(p => p.id === id);
    if (!eliminado) {
      throw new Error('Producto no encontrado.');
    }
    const restantes = productos.filter(p => p.id !== id);
    this.#persistencia.guardarProductos(restantes);
    return eliminado;
  }

  reabastecerProducto(id, cantidad, usuarioResponsable, motivo = 'Reabastecimiento rápido') {
    const productos = this.listarProductos();
    const prod = productos.find(p => p.id === id);
    if (!prod) {
      throw new Error('Producto no encontrado para reabastecer.');
    }

    prod.agregarStock(cantidad);
    this.#persistencia.guardarProductos(productos);

    this.registrarMovimientoKardex({
      sku: prod.sku,
      productoNombre: prod.nombre,
      tipo: MovimientoStock.TIPOS.ENTRADA,
      cantidad,
      usuarioResponsable,
      motivo,
      stockResultante: prod.stock
    });

    return prod;
  }

  descontarPorVenta(itemsCarrito, codigoTicket, usuarioResponsable) {
    const productos = this.listarProductos();

    // 1. Validación previa atómica
    for (const item of itemsCarrito) {
      const prod = productos.find(p => p.id === item.productoId);
      if (!prod) {
        throw new Error(`El producto "${item.nombre}" ya no existe en el catálogo.`);
      }
      if (prod.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para "${prod.nombre}". Disponible: ${prod.stock} uds.`);
      }
    }

    // 2. Descuento del 100% de las unidades y registro en Kardex
    for (const item of itemsCarrito) {
      const prod = productos.find(p => p.id === item.productoId);
      prod.descontarStock(item.cantidad);

      this.registrarMovimientoKardex({
        sku: prod.sku,
        productoNombre: prod.nombre,
        tipo: MovimientoStock.TIPOS.SALIDA,
        cantidad: item.cantidad,
        usuarioResponsable,
        motivo: `Venta POS #${codigoTicket}`,
        stockResultante: prod.stock
      });
    }

    this.#persistencia.guardarProductos(productos);
  }

  registrarMovimientoKardex(datosMovimiento) {
    const kardex = this.#persistencia.obtenerKardex();
    const movimiento = new MovimientoStock(datosMovimiento);
    kardex.unshift(movimiento);
    this.#persistencia.guardarKardex(kardex);
    return movimiento;
  }

  listarMovimientosKardex({ tipo = 'ALL', busqueda = '' } = {}) {
    const term = String(busqueda).trim().toLowerCase();
    return this.#persistencia.obtenerKardex().filter(m => {
      const coincideTipo = tipo === 'ALL' || m.tipo === tipo;
      const coincideTexto = !term ||
        m.sku.toLowerCase().includes(term) ||
        m.productoNombre.toLowerCase().includes(term) ||
        m.usuarioResponsable.toLowerCase().includes(term);
      return coincideTipo && coincideTexto;
    });
  }
}

/**
 * Servicio del Módulo Punto de Venta (POS) y gestión del carrito.
 */
class ModuloPOS {
  #persistencia;
  #gestorInventario;
  #carrito;

  constructor(persistencia, gestorInventario) {
    this.#persistencia = persistencia;
    this.#gestorInventario = gestorInventario;
    this.#carrito = [];
  }

  obtenerCarrito() {
    return [...this.#carrito];
  }

  agregarProducto(productoId) {
    const producto = this.#gestorInventario.obtenerPorId(productoId);
    if (!producto || producto.stock <= 0) {
      throw new Error('Este producto se encuentra agotado.');
    }

    const existente = this.#carrito.find(item => item.productoId === productoId);
    if (existente) {
      if (existente.cantidad + 1 > producto.stock) {
        throw new Error(`Stock máximo alcanzado para "${producto.nombre}" (${producto.stock} uds disponibles).`);
      }
      existente.actualizarCantidad(existente.cantidad + 1);
    } else {
      this.#carrito.push(new ItemCarrito({
        productoId: producto.id,
        sku: producto.sku,
        nombre: producto.nombre,
        categoria: producto.categoria,
        precioUnitario: producto.precio,
        cantidad: 1
      }));
    }
  }

  cambiarCantidad(productoId, delta) {
    const item = this.#carrito.find(i => i.productoId === productoId);
    if (!item) return;

    const nuevaCantidad = item.cantidad + delta;
    if (nuevaCantidad <= 0) {
      this.removerItem(productoId);
      return;
    }

    const producto = this.#gestorInventario.obtenerPorId(productoId);
    if (producto && nuevaCantidad > producto.stock) {
      throw new Error(`No puedes superar el stock físico disponible (${producto.stock} uds).`);
    }

    item.actualizarCantidad(nuevaCantidad);
  }

  removerItem(productoId) {
    this.#carrito = this.#carrito.filter(i => i.productoId !== productoId);
  }

  vaciarCarrito() {
    this.#carrito = [];
  }

  obtenerTotales() {
    const total = this.#carrito.reduce((acc, item) => acc + item.subtotal, 0);
    const subtotal = Math.round(total / (1 + Venta.IVA_PORCENTAJE));
    const iva = total - subtotal;
    const totalUnidades = this.#carrito.reduce((acc, item) => acc + item.cantidad, 0);
    return { subtotal, iva, total, totalUnidades };
  }

  procesarVenta({ usuarioResponsable, metodoPago = 'EFECTIVO', montoRecibido = null }) {
    if (this.#carrito.length === 0) {
      throw new Error('El carrito de venta está vacío.');
    }

    const venta = new Venta({
      usuarioResponsable,
      metodoPago,
      items: this.#carrito,
      montoRecibido
    });

    // Descontar stock físico al 100% y registrar SALIDA en Kardex
    this.#gestorInventario.descontarPorVenta(this.#carrito, venta.codigoTicket, usuarioResponsable);

    // Guardar venta en historial
    const ventas = this.#persistencia.obtenerVentas();
    ventas.unshift(venta);
    this.#persistencia.guardarVentas(ventas);

    // Vaciar carrito tras transacción exitosa
    this.vaciarCarrito();
    return venta;
  }

  listarVentas() {
    return this.#persistencia.obtenerVentas();
  }

  obtenerVentaPorId(id) {
    return this.listarVentas().find(v => v.id === id) || null;
  }
}

/**
 * Servicio para analítica del Dashboard, gráficas por categoría y exportación CSV.
 */
class GeneradorReportes {
  #persistencia;
  #gestorInventario;

  constructor(persistencia, gestorInventario) {
    this.#persistencia = persistencia;
    this.#gestorInventario = gestorInventario;
  }

  obtenerKPIsDashboard() {
    const productos = this.#gestorInventario.listarProductos();
    const ventas = this.#persistencia.obtenerVentas();
    const hoy = new Date().toISOString().split('T')[0];

    const ventasHoy = ventas.filter(v => v.fechaCreacion.startsWith(hoy));
    const ingresosHoy = ventasHoy.reduce((acc, v) => acc + v.total, 0);
    const totalUnidades = productos.reduce((acc, p) => acc + p.stock, 0);
    const alertas = this.#gestorInventario.obtenerAlertasReabastecimiento();

    return {
      ingresosHoy,
      transaccionesHoy: ventasHoy.length,
      totalProductos: productos.length,
      totalUnidades,
      alertasCriticas: alertas.length
    };
  }

  /**
   * Agrupa inventario o ventas por categoría para renderizar gráficas dinámicas.
   * @param {'inventario'|'ventas'} modo
   */
  obtenerDatosPorCategoria(modo = 'inventario') {
    const mapa = new Map();

    if (modo === 'ventas') {
      const ventas = this.#persistencia.obtenerVentas();
      ventas.forEach(venta => {
        venta.items.forEach(item => {
          const cat = item.categoria || 'General';
          const actual = mapa.get(cat) || { categoria: cat, valor: 0, cantidad: 0 };
          actual.valor += item.subtotal;
          actual.cantidad += item.cantidad;
          mapa.set(cat, actual);
        });
      });
    } else {
      const productos = this.#gestorInventario.listarProductos();
      productos.forEach(p => {
        const cat = p.categoria || 'General';
        const actual = mapa.get(cat) || { categoria: cat, valor: 0, cantidad: 0 };
        actual.valor += p.stock;
        actual.cantidad += 1;
        mapa.set(cat, actual);
      });
    }

    return Array.from(mapa.values()).sort((a, b) => b.valor - a.valor);
  }

  #descargarCSV(nombreArchivo, encabezados, filas) {
    const escapar = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lineas = [
      encabezados.map(escapar).join(','),
      ...filas.map(fila => fila.map(escapar).join(','))
    ];
    // BOM UTF-8 (\uFEFF) para correcta visualización de tildes en Excel
    const contenido = '\uFEFF' + lineas.join('\r\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportarInventarioCSV() {
    const productos = this.#gestorInventario.listarProductos();
    const encabezados = ['ID', 'SKU', 'Nombre', 'Categoria', 'Precio Venta (COP)', 'Stock Actual', 'Stock Minimo', 'Estado'];
    const filas = productos.map(p => [
      p.id,
      p.sku,
      p.nombre,
      p.categoria,
      p.precio,
      p.stock,
      p.stockMinimo,
      p.estadoStock()
    ]);
    const fecha = new Date().toISOString().split('T')[0];
    this.#descargarCSV(`SmartInventory_Reporte_Inventario_${fecha}.csv`, encabezados, filas);
  }

  exportarVentasCSV() {
    const ventas = this.#persistencia.obtenerVentas();
    const encabezados = ['Ticket', 'Fecha y Hora', 'Responsable', 'Metodo Pago', 'Productos', 'Subtotal Neto', 'IVA 19%', 'Total Cobrado'];
    const filas = ventas.map(v => [
      v.codigoTicket,
      new Date(v.fechaCreacion).toLocaleString('es-CO'),
      v.usuarioResponsable,
      v.metodoPago,
      v.items.map(i => `${i.cantidad}x ${i.nombre}`).join(' | '),
      v.subtotal,
      v.iva,
      v.total
    ]);
    const fecha = new Date().toISOString().split('T')[0];
    this.#descargarCSV(`SmartInventory_Registro_Ventas_${fecha}.csv`, encabezados, filas);
  }
}

