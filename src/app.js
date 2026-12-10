/**
 * ==============================================================================
 * SmartInventory Pro - Controlador Principal de Interfaz (MVC / POO)
 * Archivo: src/app.js
 *
 * Conecta el DOM con las instancias de las clases de servicio y dominio.
 * ==============================================================================
 */

class ControladorApp {
  #persistencia;
  #auth;
  #inventario;
  #pos;
  #reportes;

  #moduloActivo = 'dashboard';
  #modoGrafica = 'inventario'; // 'inventario' | 'ventas'
  #metodoPagoPOS = 'EFECTIVO';

  #filtrosInventario = { busqueda: '', categoria: 'ALL', estado: 'ALL' };
  #filtrosKardex = { tipo: 'ALL', busqueda: '' };
  #filtrosPOS = { busqueda: '', categoria: 'ALL' };

  constructor() {
    this.#persistencia = new GestorPersistencia();
    this.#auth = new GestorAuth(this.#persistencia);
    this.#inventario = new GestorInventario(this.#persistencia);
    this.#pos = new ModuloPOS(this.#persistencia, this.#inventario);
    this.#reportes = new GeneradorReportes(this.#persistencia, this.#inventario);
  }

  iniciar() {
    this.#vincularEventosGlobales();
    this.#actualizarVistaSegunSesion();
  }

  // ---------------------------------------------------------------------------
  // UTILIDADES DE FORMATO Y NOTIFICACIONES
  // ---------------------------------------------------------------------------
  formatearMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0
    }).format(Number(valor) || 0);
  }

  mostrarToast(mensaje, tipo = 'info', duracion = 3500) {
    const contenedor = document.getElementById('toast-container');
    if (!contenedor) return;

    const toast = document.createElement('div');
    toast.className = 'pointer-events-auto flex items-center space-x-3 p-4 rounded-2xl shadow-2xl text-xs font-bold border transition-all duration-300 transform translate-y-2 opacity-0 bg-slate-900 text-white';

    let icono = '';
    if (tipo === 'success') {
      toast.classList.add('border-emerald-500/50');
      icono = '<svg width="20" height="20" class="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else if (tipo === 'warning') {
      toast.classList.add('border-amber-500/50');
      icono = '<svg width="20" height="20" class="w-5 h-5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>';
    } else if (tipo === 'error') {
      toast.classList.add('border-rose-500/50');
      icono = '<svg width="20" height="20" class="w-5 h-5 text-rose-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else {
      toast.classList.add('border-slate-700');
      icono = '<svg width="20" height="20" class="w-5 h-5 text-sky-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    }

    toast.innerHTML = `${icono}<div class="flex-1">${mensaje}</div>`;
    contenedor.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-4');
      setTimeout(() => toast.remove(), 300);
    }, duracion);
  }

  // ---------------------------------------------------------------------------
  // VINCULACIÓN DE EVENTOS DEL DOM
  // ---------------------------------------------------------------------------
  #vincularEventosGlobales() {
    // Login
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.#manejarLogin();
    });

    document.getElementById('btn-demo-admin').addEventListener('click', () => {
      document.getElementById('login-username').value = 'admin';
      document.getElementById('login-password').value = 'admin123';
      this.#manejarLogin();
    });

    document.getElementById('btn-demo-cajero').addEventListener('click', () => {
      document.getElementById('login-username').value = 'cajero';
      document.getElementById('login-password').value = 'cajero123';
      this.#manejarLogin();
    });

    document.getElementById('btn-logout').addEventListener('click', () => {
      this.#auth.logout();
      this.#pos.vaciarCarrito();
      this.#actualizarVistaSegunSesion();
      this.mostrarToast('Sesión cerrada correctamente.', 'info');
    });

    // Navegación SPA
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const destino = btn.getAttribute('data-nav');
        this.navegarA(destino);
        document.getElementById('mobile-menu').classList.add('hidden');
      });
    });

    document.getElementById('brand-logo').addEventListener('click', () => {
      const usuario = this.#auth.obtenerUsuarioActual();
      if (usuario) {
        this.navegarA(usuario.esAdministrador() ? 'dashboard' : 'pos');
      }
    });

    document.getElementById('btn-mobile-menu').addEventListener('click', () => {
      document.getElementById('mobile-menu').classList.toggle('hidden');
    });

    // Dashboard
    document.getElementById('btn-export-dashboard-csv').addEventListener('click', () => {
      this.#reportes.exportarInventarioCSV();
      this.mostrarToast('Reporte de inventario exportado en formato CSV.', 'success');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      if (confirm('¿Deseas restablecer el catálogo, ventas y Kardex a los datos de demostración?')) {
        this.#persistencia.restablecerDemo();
        this.#pos.vaciarCarrito();
        this.refrescarTodo();
        this.mostrarToast('Datos de demostración restablecidos.', 'info');
      }
    });

    document.getElementById('chart-mode-inventario').addEventListener('click', () => {
      this.#modoGrafica = 'inventario';
      this.#renderGraficaDashboard();
    });

    document.getElementById('chart-mode-ventas').addEventListener('click', () => {
      this.#modoGrafica = 'ventas';
      this.#renderGraficaDashboard();
    });

    // Inventario
    document.getElementById('btn-new-product').addEventListener('click', () => this.#abrirModalProducto());
    document.getElementById('btn-close-product-modal').addEventListener('click', () => this.#cerrarModalProducto());
    document.getElementById('btn-cancel-product-modal').addEventListener('click', () => this.#cerrarModalProducto());
    document.getElementById('form-product').addEventListener('submit', (e) => this.#guardarProductoFormulario(e));

    document.getElementById('inventory-search-input').addEventListener('input', (e) => {
      this.#filtrosInventario.busqueda = e.target.value;
      this.#renderInventario();
    });
    document.getElementById('inventory-category-filter').addEventListener('change', (e) => {
      this.#filtrosInventario.categoria = e.target.value;
      this.#renderInventario();
    });
    document.getElementById('inventory-stock-filter').addEventListener('change', (e) => {
      this.#filtrosInventario.estado = e.target.value;
      this.#renderInventario();
    });

    // Kardex
    document.getElementById('kardex-search-input').addEventListener('input', (e) => {
      this.#filtrosKardex.busqueda = e.target.value;
      this.#renderKardex();
    });
    document.getElementById('kardex-type-filter').addEventListener('change', (e) => {
      this.#filtrosKardex.tipo = e.target.value;
      this.#renderKardex();
    });

    // POS
    document.getElementById('pos-search-input').addEventListener('input', (e) => {
      this.#filtrosPOS.busqueda = e.target.value;
      this.#renderPOSCatalogo();
    });
    document.getElementById('btn-pos-clear').addEventListener('click', () => {
      if (this.#pos.obtenerCarrito().length === 0) return;
      this.#pos.vaciarCarrito();
      this.#renderPOSCarrito();
      this.mostrarToast('Ticket vaciado.', 'info');
    });
    document.getElementById('pos-checkout-btn').addEventListener('click', () => this.#abrirModalCheckout());

    // Checkout POS
    document.getElementById('btn-close-checkout-modal').addEventListener('click', () => this.#cerrarModalCheckout());
    document.getElementById('btn-cancel-checkout').addEventListener('click', () => this.#cerrarModalCheckout());
    document.querySelectorAll('.pay-method-btn').forEach(btn => {
      btn.addEventListener('click', () => this.#seleccionarMetodoPago(btn.getAttribute('data-pay')));
    });
    document.getElementById('checkout-cash-received').addEventListener('input', () => this.#calcularCambioCheckout());
    document.getElementById('btn-confirm-sale').addEventListener('click', () => this.#confirmarVentaPOS());

    // Modal Ticket
    document.getElementById('btn-close-receipt-top').addEventListener('click', () => this.#cerrarModalTicket());
    document.getElementById('btn-close-receipt-bottom').addEventListener('click', () => this.#cerrarModalTicket());
    document.getElementById('btn-print-receipt').addEventListener('click', () => window.print());

    // Registro de Ventas
    document.getElementById('btn-export-sales-csv').addEventListener('click', () => {
      this.#reportes.exportarVentasCSV();
      this.mostrarToast('Historial de ventas exportado a CSV.', 'success');
    });
  }

  // ---------------------------------------------------------------------------
  // AUTENTICACIÓN Y CONTROL RBAC
  // ---------------------------------------------------------------------------
  #manejarLogin() {
    const userInput = document.getElementById('login-username').value;
    const passInput = document.getElementById('login-password').value;
    const errorBox = document.getElementById('login-error');
    const errorText = document.getElementById('login-error-text');

    try {
      const usuario = this.#auth.login(userInput, passInput);
      errorBox.classList.add('hidden');
      document.getElementById('login-form').reset();
      this.#actualizarVistaSegunSesion();
      this.mostrarToast(`Bienvenido, ${usuario.nombreCompleto} (${usuario.rol}).`, 'success');
    } catch (error) {
      errorText.textContent = error.message;
      errorBox.classList.remove('hidden');
    }
  }

  #actualizarVistaSegunSesion() {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    const usuario = this.#auth.obtenerUsuarioActual();

    if (!usuario) {
      loginScreen.classList.remove('hidden');
      appShell.classList.add('hidden');
      return;
    }

    loginScreen.classList.add('hidden');
    appShell.classList.remove('hidden');

    document.getElementById('header-user-name').textContent = usuario.nombreCompleto;
    document.getElementById('header-user-role').textContent = usuario.rol;

    // Aplicar permisos RBAC visuales
    const esAdmin = usuario.esAdministrador();
    document.getElementById('cajero-restriction-banner').classList.toggle('hidden', esAdmin);

    ['dashboard', 'inventory', 'kardex'].forEach(mod => {
      const navDesktop = document.getElementById(`nav-btn-${mod}`);
      if (navDesktop) navDesktop.classList.toggle('hidden', !esAdmin);
      const navMobile = document.querySelector(`.mobile-nav-item[data-nav="${mod}"]`);
      if (navMobile) navMobile.classList.toggle('hidden', !esAdmin);
    });

    this.navegarA(esAdmin ? 'dashboard' : 'pos');
    this.refrescarTodo();
  }

  navegarA(modulo) {
    if (!this.#auth.puedeAcceder(modulo)) {
      this.mostrarToast('Acceso denegado: El rol Cajero solo tiene acceso a POS y Registro de Ventas.', 'warning');
      return;
    }

    this.#moduloActivo = modulo;
    const modulos = ['dashboard', 'inventory', 'kardex', 'pos', 'sales'];

    modulos.forEach(m => {
      const sec = document.getElementById(`section-${m}`);
      if (sec) sec.classList.toggle('hidden', m !== modulo);

      const btn = document.getElementById(`nav-btn-${m}`);
      if (btn) {
        if (m === modulo) {
          btn.className = 'nav-tab px-3 py-2 rounded-xl text-xs lg:text-sm font-bold transition-all flex items-center space-x-1.5 text-white bg-slate-800 border border-slate-700 shadow-md';
        } else {
          btn.className = 'nav-tab px-3 py-2 rounded-xl text-xs lg:text-sm font-semibold transition-all flex items-center space-x-1.5 text-slate-300 hover:text-white hover:bg-slate-800';
        }
      }
    });

    if (modulo === 'dashboard') this.#renderDashboard();
    if (modulo === 'inventory') this.#renderInventario();
    if (modulo === 'kardex') this.#renderKardex();
    if (modulo === 'pos') {
      this.#renderPOSCatalogo();
      this.#renderPOSCarrito();
    }
    if (modulo === 'sales') this.#renderRegistroVentas();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  refrescarTodo() {
    this.#renderDashboard();
    this.#renderInventario();
    this.#renderKardex();
    this.#renderPOSCatalogo();
    this.#renderPOSCarrito();
    this.#renderRegistroVentas();
  }

  // ---------------------------------------------------------------------------
  // RENDERIZADO: DASHBOARD Y GRÁFICA POR CATEGORÍA
  // ---------------------------------------------------------------------------
  #renderDashboard() {
    const kpis = this.#reportes.obtenerKPIsDashboard();
    document.getElementById('kpi-today-income').textContent = this.formatearMoneda(kpis.ingresosHoy);
    document.getElementById('kpi-today-sales-count').textContent = kpis.transaccionesHoy;
    document.getElementById('kpi-total-products').textContent = kpis.totalProductos;
    document.getElementById('kpi-total-units').textContent = `${kpis.totalUnidades} unidades en almacén`;
    document.getElementById('kpi-low-stock-count').textContent = kpis.alertasCriticas;

    const navBadgeAlerts = document.getElementById('nav-badge-alerts');
    if (navBadgeAlerts) {
      navBadgeAlerts.textContent = kpis.alertasCriticas;
      navBadgeAlerts.classList.toggle('hidden', kpis.alertasCriticas === 0);
    }

    const alertsBadge = document.getElementById('badge-total-alerts');
    if (alertsBadge) {
      alertsBadge.textContent = `${kpis.alertasCriticas} producto${kpis.alertasCriticas === 1 ? '' : 's'} requieren atención`;
      alertsBadge.className = kpis.alertasCriticas > 0
        ? 'self-start sm:self-auto px-3 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200'
        : 'self-start sm:self-auto px-3 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200';
    }

    this.#renderGraficaDashboard();
    this.#renderTablaAlertas();
  }

  #renderGraficaDashboard() {
    const btnInv = document.getElementById('chart-mode-inventario');
    const btnVta = document.getElementById('chart-mode-ventas');

    if (this.#modoGrafica === 'inventario') {
      btnInv.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-sm transition';
      btnVta.className = 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition';
    } else {
      btnVta.className = 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-sm transition';
      btnInv.className = 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition';
    }

    const datos = this.#reportes.obtenerDatosPorCategoria(this.#modoGrafica);
    const total = datos.reduce((acc, d) => acc + d.valor, 0);
    const paleta = ['#10b981', '#6366f1', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#f97316'];

    const donutContainer = document.getElementById('dashboard-donut-chart');
    const barsContainer = document.getElementById('dashboard-bars-chart');

    if (total === 0 || datos.length === 0) {
      donutContainer.innerHTML = '<div class="text-xs text-slate-400 font-semibold text-center">Sin datos disponibles</div>';
      barsContainer.innerHTML = '<div class="text-xs text-slate-400 font-semibold">No hay registros suficientes para graficar.</div>';
      return;
    }

    // Gráfica de Dona SVG
    const radio = 68;
    const circunferencia = 2 * Math.PI * radio;
    let acumulado = 0;

    const segmentos = datos.map((d, idx) => {
      const porcentaje = d.valor / total;
      const longitud = porcentaje * circunferencia;
      const offset = -acumulado;
      acumulado += longitud;
      const color = paleta[idx % paleta.length];
      return `<circle cx="96" cy="96" r="${radio}" fill="transparent" stroke="${color}" stroke-width="24" stroke-dasharray="${longitud} ${circunferencia}" stroke-dashoffset="${offset}" />`;
    }).join('');

    const etiquetaCentro = this.#modoGrafica === 'ventas' ? this.formatearMoneda(total) : `${total} uds`;
    const subEtiquetaCentro = this.#modoGrafica === 'ventas' ? 'Total Ventas' : 'Total Stock';

    donutContainer.innerHTML = `
      <svg class="chart-svg w-48 h-48 -rotate-90" viewBox="0 0 192 192">
        <circle cx="96" cy="96" r="${radio}" fill="transparent" stroke="#f1f5f9" stroke-width="24" />
        ${segmentos}
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">${subEtiquetaCentro}</span>
        <span class="text-sm font-black text-slate-900 mt-0.5">${etiquetaCentro}</span>
      </div>
    `;

    // Gráfica de Barras Horizontales
    const maximo = Math.max(...datos.map(d => d.valor), 1);
    barsContainer.innerHTML = datos.map((d, idx) => {
      const color = paleta[idx % paleta.length];
      const pctTotal = Math.round((d.valor / total) * 100);
      const anchoBarra = Math.max(4, Math.round((d.valor / maximo) * 100));
      const valorTexto = this.#modoGrafica === 'ventas'
        ? `${this.formatearMoneda(d.valor)} (${d.cantidad} uds)`
        : `${d.valor} uds (${d.cantidad} prod.)`;

      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full inline-block" style="background-color:${color}"></span>
              <span class="font-bold text-slate-800">${d.categoria}</span>
            </div>
            <span class="font-semibold text-slate-600">${valorTexto} • <strong class="text-slate-900">${pctTotal}%</strong></span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" style="width:${anchoBarra}%; background-color:${color}"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  #renderTablaAlertas() {
    const tbody = document.getElementById('dashboard-alerts-tbody');
    const alertas = this.#inventario.obtenerAlertasReabastecimiento();

    if (alertas.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-semibold">
            ¡Excelente! Todos los productos tienen existencias sobre el stock mínimo.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = alertas.map(p => {
      const agotado = p.stock === 0;
      const deficit = Math.max(0, p.stockMinimo - p.stock);
      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100">
          <td class="py-3 px-4 font-mono font-bold text-xs text-slate-600">${p.sku}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${p.nombre}</td>
          <td class="py-3 px-4 text-xs"><span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-semibold">${p.categoria}</span></td>
          <td class="py-3 px-4 text-center font-black ${agotado ? 'text-rose-600' : 'text-amber-600'}">${p.stock}</td>
          <td class="py-3 px-4 text-center text-xs font-bold text-slate-500">${p.stockMinimo}</td>
          <td class="py-3 px-4 text-center"><span class="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">-${deficit} uds</span></td>
          <td class="py-3 px-4 text-center">
            ${agotado
              ? '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200">Agotado</span>'
              : '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200">Por agotarse</span>'}
          </td>
          <td class="py-3 px-4 text-right">
            <button data-restock-id="${p.id}" data-restock-qty="10"
                    class="btn-quick-restock inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition">
              <span>+10 Uds</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('.btn-quick-restock').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-restock-id');
        const qty = Number(btn.getAttribute('data-restock-qty'));
        this.#reabastecerRapido(id, qty);
      });
    });
  }

  #reabastecerRapido(id, cantidad) {
    try {
      const usuario = this.#auth.obtenerUsuarioActual();
      const prod = this.#inventario.reabastecerProducto(id, cantidad, usuario.nombreCompleto, `Reabastecimiento rápido (+${cantidad} uds)`);
      this.refrescarTodo();
      this.mostrarToast(`+${cantidad} uds agregadas a "${prod.nombre}". Stock actual: ${prod.stock}.`, 'success');
    } catch (error) {
      this.mostrarToast(error.message, 'error');
    }
  }

  // ---------------------------------------------------------------------------
  // RENDERIZADO: INVENTARIO (CRUD)
  // ---------------------------------------------------------------------------
  #renderInventario() {
    const selectCat = document.getElementById('inventory-category-filter');
    const categorias = this.#inventario.obtenerCategorias();
    const catActual = this.#filtrosInventario.categoria;
    selectCat.innerHTML = '<option value="ALL">Todas las Categorías</option>' +
      categorias.map(c => `<option value="${c}" ${c === catActual ? 'selected' : ''}>${c}</option>`).join('');

    const todos = this.#inventario.listarProductos();
    const filtrados = this.#inventario.filtrarProductos(this.#filtrosInventario);

    document.getElementById('inventory-count-label').textContent = `Mostrando ${filtrados.length} de ${todos.length} productos registrados`;

    const tbody = document.getElementById('inventory-table-tbody');
    if (filtrados.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-semibold">
            No se encontraron productos que coincidan con los filtros seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtrados.map(p => {
      const estado = p.estadoStock();
      let badge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">Óptimo</span>';
      if (estado === 'Agotado') {
        badge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200">Agotado</span>';
      } else if (estado === 'Por agotarse') {
        badge = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200">Por agotarse</span>';
      }

      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100" title="${p.resumen()}">
          <td class="py-3.5 px-4 font-mono font-bold text-xs text-slate-700">${p.sku}</td>
          <td class="py-3.5 px-4 font-bold text-slate-900">${p.nombre}</td>
          <td class="py-3.5 px-4 text-xs"><span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-bold">${p.categoria}</span></td>
          <td class="py-3.5 px-4 text-right font-black text-slate-900">${this.formatearMoneda(p.precio)}</td>
          <td class="py-3.5 px-4 text-center font-black ${p.requiereReabastecimiento() ? 'text-amber-600' : 'text-slate-800'}">${p.stock}</td>
          <td class="py-3.5 px-4 text-center text-xs font-bold text-slate-500">${p.stockMinimo}</td>
          <td class="py-3.5 px-4 text-center">${badge}</td>
          <td class="py-3.5 px-4 text-center">
            <div class="inline-flex items-center space-x-1">
              <button data-action="restock" data-id="${p.id}" title="Reabastecer +5 uds" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              </button>
              <button data-action="edit" data-id="${p.id}" title="Editar producto" class="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              </button>
              <button data-action="delete" data-id="${p.id}" title="Eliminar producto" class="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        if (action === 'restock') this.#reabastecerRapido(id, 5);
        if (action === 'edit') this.#abrirModalProducto(id);
        if (action === 'delete') this.#eliminarProducto(id);
      });
    });
  }

  #abrirModalProducto(id = null) {
    if (!this.#auth.puedeAcceder('inventory')) {
      this.mostrarToast('No tienes permisos para modificar el inventario.', 'error');
      return;
    }

    const titulo = document.getElementById('modal-product-title');
    if (id) {
      const prod = this.#inventario.obtenerPorId(id);
      if (!prod) return;
      titulo.textContent = 'Editar Producto';
      document.getElementById('prod-id').value = prod.id;
      document.getElementById('prod-sku').value = prod.sku;
      document.getElementById('prod-name').value = prod.nombre;
      document.getElementById('prod-category').value = prod.categoria;
      document.getElementById('prod-price').value = prod.precio;
      document.getElementById('prod-stock').value = prod.stock;
      document.getElementById('prod-min-stock').value = prod.stockMinimo;
    } else {
      titulo.textContent = 'Nuevo Producto';
      document.getElementById('form-product').reset();
      document.getElementById('prod-id').value = '';
      document.getElementById('prod-sku').value = `SKU-${String(this.#inventario.listarProductos().length + 1).padStart(3, '0')}`;
      document.getElementById('prod-min-stock').value = '5';
    }

    document.getElementById('modal-product').classList.remove('hidden');
  }

  #cerrarModalProducto() {
    document.getElementById('modal-product').classList.add('hidden');
  }

  #guardarProductoFormulario(e) {
    e.preventDefault();
    const id = document.getElementById('prod-id').value;
    const datos = {
      sku: document.getElementById('prod-sku').value,
      nombre: document.getElementById('prod-name').value,
      categoria: document.getElementById('prod-category').value,
      precio: Number(document.getElementById('prod-price').value),
      stock: Number(document.getElementById('prod-stock').value),
      stockMinimo: Number(document.getElementById('prod-min-stock').value)
    };

    try {
      const usuario = this.#auth.obtenerUsuarioActual().nombreCompleto;
      if (id) {
        const actualizado = this.#inventario.actualizarProducto(id, datos, usuario);
        this.mostrarToast(`Producto "${actualizado.nombre}" actualizado.`, 'success');
      } else {
        const creado = this.#inventario.crearProducto(datos, usuario);
        this.mostrarToast(`Producto "${creado.nombre}" creado con éxito.`, 'success');
      }
      this.#cerrarModalProducto();
      this.refrescarTodo();
    } catch (error) {
      this.mostrarToast(error.message, 'error');
    }
  }

  #eliminarProducto(id) {
    const prod = this.#inventario.obtenerPorId(id);
    if (!prod) return;
    if (!confirm(`¿Seguro que deseas eliminar "${prod.nombre}" (${prod.sku})?`)) return;

    try {
      this.#inventario.eliminarProducto(id);
      this.refrescarTodo();
      this.mostrarToast(`Producto "${prod.nombre}" eliminado.`, 'warning');
    } catch (error) {
      this.mostrarToast(error.message, 'error');
    }
  }

  // ---------------------------------------------------------------------------
  // RENDERIZADO: KARDEX / MOVIMIENTOS DE INVENTARIO
  // ---------------------------------------------------------------------------
  #renderKardex() {
    const movimientos = this.#inventario.listarMovimientosKardex(this.#filtrosKardex);
    document.getElementById('kardex-count-badge').textContent = `${movimientos.length} movimientos registrados`;

    const tbody = document.getElementById('kardex-table-tbody');
    if (movimientos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-semibold">
            No hay movimientos de Kardex para los criterios seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = movimientos.map(m => {
      const esEntrada = m.tipo === MovimientoStock.TIPOS.ENTRADA;
      const fecha = new Date(m.fechaCreacion).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100" title="${m.resumen()}">
          <td class="py-3 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">${fecha}</td>
          <td class="py-3 px-4 font-mono font-bold text-xs text-slate-700">${m.sku}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${m.productoNombre}</td>
          <td class="py-3 px-4 text-center">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black ${
              esEntrada
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : 'bg-rose-100 text-rose-800 border border-rose-200'
            }">${m.tipo}</span>
          </td>
          <td class="py-3 px-4 text-center font-black ${esEntrada ? 'text-emerald-600' : 'text-rose-600'}">
            ${esEntrada ? '+' : '-'}${m.cantidad}
          </td>
          <td class="py-3 px-4 text-center font-bold text-slate-700">${m.stockResultante}</td>
          <td class="py-3 px-4 text-xs text-slate-600">${m.motivo || '-'}</td>
          <td class="py-3 px-4 text-xs font-semibold text-slate-800">${m.usuarioResponsable}</td>
        </tr>
      `;
    }).join('');
  }

  // ---------------------------------------------------------------------------
  // RENDERIZADO: PUNTO DE VENTA (POS)
  // ---------------------------------------------------------------------------
  #renderPOSCatalogo() {
    const categorias = ['ALL', ...this.#inventario.obtenerCategorias()];
    const chipsContainer = document.getElementById('pos-category-chips');

    chipsContainer.innerHTML = categorias.map(cat => {
      const activo = cat === this.#filtrosPOS.categoria;
      const texto = cat === 'ALL' ? 'Todos' : cat;
      return `
        <button data-pos-cat="${cat}" class="px-3 py-1 text-xs font-bold rounded-xl whitespace-nowrap transition border ${
          activo ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
        }">${texto}</button>
      `;
    }).join('');

    chipsContainer.querySelectorAll('button[data-pos-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.#filtrosPOS.categoria = btn.getAttribute('data-pos-cat');
        this.#renderPOSCatalogo();
      });
    });

    const filtrados = this.#inventario.filtrarProductos({
      busqueda: this.#filtrosPOS.busqueda,
      categoria: this.#filtrosPOS.categoria
    });

    document.getElementById('pos-products-count').textContent = `${filtrados.length} productos`;

    const grid = document.getElementById('pos-products-grid');
    if (filtrados.length === 0) {
      grid.innerHTML = '<div class="col-span-full py-12 text-center text-slate-400 text-xs font-bold">No hay productos disponibles para esta búsqueda.</div>';
      return;
    }

    grid.innerHTML = filtrados.map(p => {
      const agotado = p.stock === 0;
      const bajo = p.requiereReabastecimiento();
      return `
        <div data-pos-add="${p.id}" class="group bg-white rounded-2xl p-4 border transition-all text-left flex flex-col justify-between ${
          agotado
            ? 'opacity-60 cursor-not-allowed border-dashed border-rose-200 bg-rose-50/20'
            : 'border-slate-200 hover:border-emerald-500 hover:shadow-lg cursor-pointer hover:-translate-y-0.5'
        }">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-[10px] font-mono font-bold text-slate-400 group-hover:text-emerald-600">${p.sku}</span>
              ${agotado
                ? '<span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">Agotado</span>'
                : bajo
                  ? `<span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">${p.stock} disp.</span>`
                  : `<span class="text-[10px] font-bold text-slate-500">${p.stock} disp.</span>`}
            </div>
            <h4 class="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700">${p.nombre}</h4>
            <p class="text-[10px] text-slate-400 mt-1">${p.categoria}</p>
          </div>
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs font-black text-slate-900">${this.formatearMoneda(p.precio)}</span>
            <span class="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-emerald-600 text-slate-600 group-hover:text-white flex items-center justify-center transition font-black">+</span>
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-pos-add]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-pos-add');
        try {
          this.#pos.agregarProducto(id);
          this.#renderPOSCarrito();
        } catch (error) {
          this.mostrarToast(error.message, 'warning');
        }
      });
    });
  }

  #renderPOSCarrito() {
    const carrito = this.#pos.obtenerCarrito();
    const totales = this.#pos.obtenerTotales();

    const badge = document.getElementById('nav-badge-cart');
    badge.textContent = totales.totalUnidades;
    badge.classList.toggle('hidden', totales.totalUnidades === 0);

    document.getElementById('pos-subtotal').textContent = this.formatearMoneda(totales.subtotal);
    document.getElementById('pos-tax').textContent = this.formatearMoneda(totales.iva);
    document.getElementById('pos-total').textContent = this.formatearMoneda(totales.total);
    document.getElementById('pos-checkout-btn').disabled = carrito.length === 0;

    const container = document.getElementById('pos-cart-items-container');
    if (carrito.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
          <p class="text-xs font-bold text-slate-600">Carrito de Venta Vacío</p>
          <p class="text-[11px] text-slate-400 mt-1">Selecciona productos del catálogo para armar el ticket.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = carrito.map(item => `
      <div class="py-2.5 flex items-center justify-between text-xs">
        <div class="flex-1 pr-2">
          <div class="font-bold text-slate-800 line-clamp-1">${item.nombre}</div>
          <div class="text-[11px] text-slate-400 font-mono">${item.sku} • ${this.formatearMoneda(item.precioUnitario)} c/u</div>
        </div>
        <div class="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl">
          <button data-cart-dec="${item.productoId}" class="w-5 h-5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center font-black text-xs">-</button>
          <span class="w-6 text-center font-black text-slate-800 text-xs">${item.cantidad}</span>
          <button data-cart-inc="${item.productoId}" class="w-5 h-5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center font-black text-xs">+</button>
        </div>
        <div class="w-20 text-right font-black text-slate-800 pl-2">${this.formatearMoneda(item.subtotal)}</div>
        <button data-cart-rem="${item.productoId}" class="text-slate-300 hover:text-rose-500 transition ml-2 p-1" title="Quitar">✕</button>
      </div>
    `).join('');

    container.querySelectorAll('[data-cart-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.#pos.cambiarCantidad(btn.getAttribute('data-cart-dec'), -1);
        this.#renderPOSCarrito();
      });
    });

    container.querySelectorAll('[data-cart-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        try {
          this.#pos.cambiarCantidad(btn.getAttribute('data-cart-inc'), 1);
          this.#renderPOSCarrito();
        } catch (error) {
          this.mostrarToast(error.message, 'warning');
        }
      });
    });

    container.querySelectorAll('[data-cart-rem]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.#pos.removerItem(btn.getAttribute('data-cart-rem'));
        this.#renderPOSCarrito();
      });
    });
  }

  #abrirModalCheckout() {
    const totales = this.#pos.obtenerTotales();
    if (totales.totalUnidades === 0) return;

    document.getElementById('checkout-modal-total').textContent = this.formatearMoneda(totales.total);
    document.getElementById('checkout-modal-items-count').textContent = `${totales.totalUnidades} artículos en el ticket`;
    document.getElementById('checkout-cash-received').value = totales.total;
    this.#seleccionarMetodoPago('EFECTIVO');
    this.#calcularCambioCheckout();
    document.getElementById('modal-checkout').classList.remove('hidden');
  }

  #cerrarModalCheckout() {
    document.getElementById('modal-checkout').classList.add('hidden');
  }

  #seleccionarMetodoPago(metodo) {
    this.#metodoPagoPOS = metodo;
    document.querySelectorAll('.pay-method-btn').forEach(btn => {
      const activo = btn.getAttribute('data-pay') === metodo;
      btn.className = activo
        ? 'pay-method-btn py-2.5 px-2 rounded-xl border text-xs font-bold transition border-emerald-500 bg-emerald-50 text-emerald-700'
        : 'pay-method-btn py-2.5 px-2 rounded-xl border text-xs font-bold transition border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
    });
    document.getElementById('checkout-cash-fields').classList.toggle('hidden', metodo !== 'EFECTIVO');
  }

  #calcularCambioCheckout() {
    const { total } = this.#pos.obtenerTotales();
    const recibido = Number(document.getElementById('checkout-cash-received').value) || 0;
    const cambio = recibido - total;
    const label = document.getElementById('checkout-cash-change');

    if (cambio >= 0) {
      label.textContent = this.formatearMoneda(cambio);
      label.className = 'text-sm font-black text-emerald-700';
    } else {
      label.textContent = `Faltan: ${this.formatearMoneda(Math.abs(cambio))}`;
      label.className = 'text-sm font-black text-rose-600';
    }
  }

  #confirmarVentaPOS() {
    try {
      const usuario = this.#auth.obtenerUsuarioActual();
      const montoRecibido = this.#metodoPagoPOS === 'EFECTIVO'
        ? Number(document.getElementById('checkout-cash-received').value)
        : null;

      const venta = this.#pos.procesarVenta({
        usuarioResponsable: usuario.nombreCompleto,
        metodoPago: this.#metodoPagoPOS,
        montoRecibido
      });

      this.#cerrarModalCheckout();
      this.refrescarTodo();
      this.#mostrarModalTicket(venta);
      this.mostrarToast(`¡Venta #${venta.codigoTicket} registrada! Stock y Kardex actualizados.`, 'success', 4500);
    } catch (error) {
      this.mostrarToast(error.message, 'error');
    }
  }

  #mostrarModalTicket(venta) {
    document.getElementById('receipt-id').textContent = `#${venta.codigoTicket}`;
    document.getElementById('receipt-date').textContent = new Date(venta.fechaCreacion).toLocaleString('es-CO');
    document.getElementById('receipt-cashier').textContent = venta.usuarioResponsable;
    document.getElementById('receipt-payment-method').textContent = venta.metodoPago;

    document.getElementById('receipt-items-tbody').innerHTML = venta.items.map(item => `
      <tr>
        <td class="py-1"><span class="font-bold">${item.cantidad}x</span> ${item.nombre}</td>
        <td class="py-1 text-right font-bold">${this.formatearMoneda(item.subtotal)}</td>
      </tr>
    `).join('');

    document.getElementById('receipt-subtotal').textContent = this.formatearMoneda(venta.subtotal);
    document.getElementById('receipt-tax').textContent = this.formatearMoneda(venta.iva);
    document.getElementById('receipt-total').textContent = this.formatearMoneda(venta.total);

    document.getElementById('modal-receipt').classList.remove('hidden');
  }

  #cerrarModalTicket() {
    document.getElementById('modal-receipt').classList.add('hidden');
  }

  // ---------------------------------------------------------------------------
  // RENDERIZADO: REGISTRO DE VENTAS
  // ---------------------------------------------------------------------------
  #renderRegistroVentas() {
    const ventas = this.#pos.listarVentas();
    document.getElementById('sales-total-recorded-badge').textContent = `${ventas.length} transacciones registradas`;

    const tbody = document.getElementById('sales-history-tbody');
    if (ventas.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" class="py-10 text-center text-slate-400 text-xs font-bold">No hay ventas registradas todavía.</td></tr>';
      return;
    }

    tbody.innerHTML = ventas.map(v => {
      const fecha = new Date(v.fechaCreacion).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' });
      const resumenItems = v.items.map(i => `${i.cantidad}x ${i.nombre}`).join(', ');
      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100" title="${v.resumen()}">
          <td class="py-3.5 px-4 font-mono font-bold text-xs text-slate-900">#${v.codigoTicket}</td>
          <td class="py-3.5 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">${fecha}</td>
          <td class="py-3.5 px-4 text-xs font-semibold text-slate-700">${v.usuarioResponsable}</td>
          <td class="py-3.5 px-4 text-xs">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold ${
              v.metodoPago === 'EFECTIVO' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
              v.metodoPago === 'TARJETA' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
              'bg-cyan-50 text-cyan-700 border border-cyan-200'
            }">${v.metodoPago}</span>
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-600 max-w-xs truncate" title="${resumenItems}">${resumenItems}</td>
          <td class="py-3.5 px-4 text-right text-xs font-bold text-slate-500">${this.formatearMoneda(v.subtotal)}</td>
          <td class="py-3.5 px-4 text-right text-xs font-bold text-slate-500">${this.formatearMoneda(v.iva)}</td>
          <td class="py-3.5 px-4 text-right font-black text-slate-900">${this.formatearMoneda(v.total)}</td>
          <td class="py-3.5 px-4 text-center">
            <button data-sale-detail="${v.id}" title="Ver detalle / Imprimir Ticket"
                    class="px-2.5 py-1 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition">
              Ver Ticket
            </button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('button[data-sale-detail]').forEach(btn => {
      btn.addEventListener('click', () => {
        const venta = this.#pos.obtenerVentaPorId(btn.getAttribute('data-sale-detail'));
        if (venta) this.#mostrarModalTicket(venta);
      });
    });
  }
}

// Punto de entrada de la aplicación
document.addEventListener('DOMContentLoaded', () => {
  window.smartInventoryApp = new ControladorApp();
  window.smartInventoryApp.iniciar();
});

