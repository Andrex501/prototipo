/**
 * ==============================================================================
 * SmartInventory Pro - Capa de Dominio (POO ES6+)
 * Archivo: src/models/Dominio.js
 *
 * Implementa:
 * - Abstracción y Herencia: EntidadBase (superclase abstracta)
 * - Encapsulamiento: Campos privados (#) y validación en setters/constructores
 * - Polimorfismo: Métodos resumen() y serializar() sobreescritos en cada clase
 * ==============================================================================
 */

/**
 * Superclase abstracta base para todas las entidades del dominio.
 */
class EntidadBase {
  #id;
  #fechaCreacion;

  constructor(id = null, fechaCreacion = null) {
    if (new.target === EntidadBase) {
      throw new Error('EntidadBase es una clase abstracta y no puede instanciarse directamente.');
    }
    this.#id = id || `${this.constructor.name.toLowerCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    this.#fechaCreacion = fechaCreacion || new Date().toISOString();
  }

  get id() {
    return this.#id;
  }

  get fechaCreacion() {
    return this.#fechaCreacion;
  }

  /**
   * Método polimórfico que debe ser implementado por cada subclase.
   * @returns {string}
   */
  resumen() {
    throw new Error(`El método resumen() debe implementarse en ${this.constructor.name}.`);
  }

  /**
   * Método polimórfico para serialización a objeto plano (LocalStorage / JSON).
   * @returns {Object}
   */
  serializar() {
    return {
      id: this.#id,
      fechaCreacion: this.#fechaCreacion
    };
  }
}

/**
 * Entidad Usuario para autenticación y control de acceso basado en roles (RBAC).
 */
class Usuario extends EntidadBase {
  #username;
  #password;
  #nombreCompleto;
  #rol;

  static ROLES = Object.freeze({
    ADMIN: 'Administrador',
    CAJERO: 'Cajero'
  });

  constructor({ id = null, fechaCreacion = null, username, password, nombreCompleto, rol }) {
    super(id, fechaCreacion);
    if (!username || !username.trim()) {
      throw new Error('El nombre de usuario es obligatorio.');
    }
    if (!password || String(password).length < 4) {
      throw new Error('La contraseña debe tener al menos 4 caracteres.');
    }
    if (!Object.values(Usuario.ROLES).includes(rol)) {
      throw new Error(`Rol inválido: ${rol}.`);
    }

    this.#username = username.trim().toLowerCase();
    this.#password = String(password);
    this.#nombreCompleto = (nombreCompleto || username).trim();
    this.#rol = rol;
  }

  get username() { return this.#username; }
  get nombreCompleto() { return this.#nombreCompleto; }
  get rol() { return this.#rol; }

  autenticar(password) {
    return this.#password === String(password);
  }

  esAdministrador() {
    return this.#rol === Usuario.ROLES.ADMIN;
  }

  puedeAcceder(modulo) {
    if (this.esAdministrador()) return true;
    return modulo === 'pos' || modulo === 'sales';
  }

  resumen() {
    return `${this.#nombreCompleto} (@${this.#username}) — Rol: ${this.#rol}`;
  }

  serializar() {
    return {
      ...super.serializar(),
      username: this.#username,
      password: this.#password,
      nombreCompleto: this.#nombreCompleto,
      rol: this.#rol
    };
  }

  /**
   * Devuelve una vista segura sin contraseña para almacenar la sesión activa.
   */
  serializarSesion() {
    return {
      ...super.serializar(),
      username: this.#username,
      nombreCompleto: this.#nombreCompleto,
      rol: this.#rol
    };
  }
}

/**
 * Entidad Producto del inventario retail.
 */
class Producto extends EntidadBase {
  #sku;
  #nombre;
  #categoria;
  #precio;
  #stock;
  #stockMinimo;

  constructor({ id = null, fechaCreacion = null, sku, nombre, categoria, precio, stock, stockMinimo }) {
    super(id, fechaCreacion);
    this.sku = sku;
    this.nombre = nombre;
    this.categoria = categoria;
    this.precio = precio;
    this.stock = stock;
    this.stockMinimo = stockMinimo;
  }

  get sku() { return this.#sku; }
  set sku(valor) {
    const limpio = String(valor || '').trim().toUpperCase();
    if (!limpio) throw new Error('El código SKU es obligatorio.');
    this.#sku = limpio;
  }

  get nombre() { return this.#nombre; }
  set nombre(valor) {
    const limpio = String(valor || '').trim();
    if (!limpio) throw new Error('El nombre del producto es obligatorio.');
    this.#nombre = limpio;
  }

  get categoria() { return this.#categoria; }
  set categoria(valor) {
    const limpio = String(valor || '').trim();
    this.#categoria = limpio || 'General';
  }

  get precio() { return this.#precio; }
  set precio(valor) {
    const num = Number(valor);
    if (Number.isNaN(num) || num <= 0) {
      throw new Error('El precio de venta debe ser un valor positivo mayor a 0.');
    }
    this.#precio = Math.round(num);
  }

  get stock() { return this.#stock; }
  set stock(valor) {
    const num = Number(valor);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error('El stock actual debe ser un número entero igual o mayor a 0.');
    }
    this.#stock = num;
  }

  get stockMinimo() { return this.#stockMinimo; }
  set stockMinimo(valor) {
    const num = Number(valor);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error('El stock mínimo debe ser un número entero igual o mayor a 0.');
    }
    this.#stockMinimo = num;
  }

  estadoStock() {
    if (this.#stock === 0) return 'Agotado';
    if (this.#stock <= this.#stockMinimo) return 'Por agotarse';
    return 'Óptimo';
  }

  requiereReabastecimiento() {
    return this.#stock <= this.#stockMinimo;
  }

  descontarStock(cantidad) {
    const cant = Number(cantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      throw new Error('La cantidad a descontar debe ser un entero positivo.');
    }
    if (cant > this.#stock) {
      throw new Error(`Stock insuficiente para "${this.#nombre}". Disponible: ${this.#stock}, solicitado: ${cant}.`);
    }
    this.#stock -= cant;
  }

  agregarStock(cantidad) {
    const cant = Number(cantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      throw new Error('La cantidad a ingresar debe ser un entero positivo.');
    }
    this.#stock += cant;
  }

  resumen() {
    return `[${this.#sku}] ${this.#nombre} (${this.#categoria}) — $${this.#precio.toLocaleString('es-CO')} | Stock: ${this.#stock} (${this.estadoStock()})`;
  }

  serializar() {
    return {
      ...super.serializar(),
      sku: this.#sku,
      nombre: this.#nombre,
      categoria: this.#categoria,
      precio: this.#precio,
      stock: this.#stock,
      stockMinimo: this.#stockMinimo
    };
  }
}

/**
 * Entidad MovimientoStock para el registro de Kardex (ENTRADA / SALIDA).
 */
class MovimientoStock extends EntidadBase {
  #sku;
  #productoNombre;
  #tipo;
  #cantidad;
  #usuarioResponsable;
  #motivo;
  #stockResultante;

  static TIPOS = Object.freeze({
    ENTRADA: 'ENTRADA',
    SALIDA: 'SALIDA'
  });

  constructor({
    id = null,
    fechaCreacion = null,
    sku,
    productoNombre,
    tipo,
    cantidad,
    usuarioResponsable,
    motivo = '',
    stockResultante = 0
  }) {
    super(id, fechaCreacion);
    if (!Object.values(MovimientoStock.TIPOS).includes(tipo)) {
      throw new Error(`Tipo de movimiento inválido: ${tipo}.`);
    }
    const cant = Number(cantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      throw new Error('La cantidad del movimiento en Kardex debe ser mayor a 0.');
    }
    if (!sku || !productoNombre) {
      throw new Error('El movimiento requiere SKU y nombre del producto.');
    }

    this.#sku = String(sku).trim().toUpperCase();
    this.#productoNombre = String(productoNombre).trim();
    this.#tipo = tipo;
    this.#cantidad = cant;
    this.#usuarioResponsable = String(usuarioResponsable || 'Sistema').trim();
    this.#motivo = String(motivo || '').trim();
    this.#stockResultante = Math.max(0, Number(stockResultante) || 0);
  }

  get sku() { return this.#sku; }
  get productoNombre() { return this.#productoNombre; }
  get tipo() { return this.#tipo; }
  get cantidad() { return this.#cantidad; }
  get usuarioResponsable() { return this.#usuarioResponsable; }
  get motivo() { return this.#motivo; }
  get stockResultante() { return this.#stockResultante; }

  resumen() {
    const signo = this.#tipo === MovimientoStock.TIPOS.ENTRADA ? '+' : '-';
    return `${this.#tipo} ${signo}${this.#cantidad} uds | [${this.#sku}] ${this.#productoNombre} — Resp: ${this.#usuarioResponsable}`;
  }

  serializar() {
    return {
      ...super.serializar(),
      sku: this.#sku,
      productoNombre: this.#productoNombre,
      tipo: this.#tipo,
      cantidad: this.#cantidad,
      usuarioResponsable: this.#usuarioResponsable,
      motivo: this.#motivo,
      stockResultante: this.#stockResultante
    };
  }
}

/**
 * Entidad ItemCarrito para representar una línea dentro del POS o de una Venta.
 */
class ItemCarrito extends EntidadBase {
  #productoId;
  #sku;
  #nombre;
  #categoria;
  #precioUnitario;
  #cantidad;

  constructor({ id = null, fechaCreacion = null, productoId, sku, nombre, categoria = 'General', precioUnitario, cantidad = 1 }) {
    super(id, fechaCreacion);
    const precio = Number(precioUnitario);
    const cant = Number(cantidad);

    if (Number.isNaN(precio) || precio < 0) {
      throw new Error('El precio unitario del ítem no puede ser negativo.');
    }
    if (!Number.isInteger(cant) || cant <= 0) {
      throw new Error('La cantidad del ítem debe ser un entero mayor a 0.');
    }

    this.#productoId = productoId;
    this.#sku = String(sku).trim().toUpperCase();
    this.#nombre = String(nombre).trim();
    this.#categoria = String(categoria || 'General').trim();
    this.#precioUnitario = Math.round(precio);
    this.#cantidad = cant;
  }

  get productoId() { return this.#productoId; }
  get sku() { return this.#sku; }
  get nombre() { return this.#nombre; }
  get categoria() { return this.#categoria; }
  get precioUnitario() { return this.#precioUnitario; }
  get cantidad() { return this.#cantidad; }
  get subtotal() { return this.#precioUnitario * this.#cantidad; }

  actualizarCantidad(nuevaCantidad) {
    const cant = Number(nuevaCantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      throw new Error('La cantidad debe ser mayor a 0.');
    }
    this.#cantidad = cant;
  }

  resumen() {
    return `${this.#cantidad}x ${this.#nombre} ($${this.subtotal.toLocaleString('es-CO')})`;
  }

  serializar() {
    return {
      ...super.serializar(),
      productoId: this.#productoId,
      sku: this.#sku,
      nombre: this.#nombre,
      categoria: this.#categoria,
      precioUnitario: this.#precioUnitario,
      cantidad: this.#cantidad,
      subtotal: this.subtotal
    };
  }
}

/**
 * Entidad Venta (Ticket / Factura liquidada en el POS).
 */
class Venta extends EntidadBase {
  #codigoTicket;
  #usuarioResponsable;
  #metodoPago;
  #items;
  #subtotal;
  #iva;
  #total;
  #montoRecibido;
  #cambio;

  static IVA_PORCENTAJE = 0.19;

  constructor({
    id = null,
    fechaCreacion = null,
    codigoTicket = null,
    usuarioResponsable,
    metodoPago = 'EFECTIVO',
    items = [],
    montoRecibido = null
  }) {
    super(id, fechaCreacion);
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('No se puede registrar una venta sin productos en el carrito.');
    }

    this.#codigoTicket = codigoTicket || `VTA-${Math.floor(1000 + Math.random() * 9000)}`;
    this.#usuarioResponsable = String(usuarioResponsable || 'Cajero').trim();
    this.#metodoPago = String(metodoPago || 'EFECTIVO').toUpperCase();
    this.#items = items.map(item => (item instanceof ItemCarrito ? item : new ItemCarrito(item)));

    // Cálculo automático con IVA del 19% incluido en el precio de venta retail
    this.#total = this.#items.reduce((acc, item) => acc + item.subtotal, 0);
    this.#subtotal = Math.round(this.#total / (1 + Venta.IVA_PORCENTAJE));
    this.#iva = this.#total - this.#subtotal;

    const recibido = montoRecibido !== null ? Number(montoRecibido) : this.#total;
    if (this.#metodoPago === 'EFECTIVO' && recibido < this.#total) {
      throw new Error('El monto recibido en efectivo no puede ser menor al total a cobrar.');
    }
    this.#montoRecibido = recibido;
    this.#cambio = Math.max(0, this.#montoRecibido - this.#total);
  }

  get codigoTicket() { return this.#codigoTicket; }
  get usuarioResponsable() { return this.#usuarioResponsable; }
  get metodoPago() { return this.#metodoPago; }
  get items() { return [...this.#items]; }
  get subtotal() { return this.#subtotal; }
  get iva() { return this.#iva; }
  get total() { return this.#total; }
  get montoRecibido() { return this.#montoRecibido; }
  get cambio() { return this.#cambio; }

  resumen() {
    const totalUnidades = this.#items.reduce((acc, item) => acc + item.cantidad, 0);
    return `Ticket #${this.#codigoTicket} — ${totalUnidades} uds | Total: $${this.#total.toLocaleString('es-CO')} (${this.#metodoPago}) por ${this.#usuarioResponsable}`;
  }

  serializar() {
    return {
      ...super.serializar(),
      codigoTicket: this.#codigoTicket,
      usuarioResponsable: this.#usuarioResponsable,
      metodoPago: this.#metodoPago,
      items: this.#items.map(i => i.serializar()),
      subtotal: this.#subtotal,
      iva: this.#iva,
      total: this.#total,
      montoRecibido: this.#montoRecibido,
      cambio: this.#cambio
    };
  }
}

