/**
 * ==============================================================================
 * SmartInventory Pro - Retail Management & POS System
 * Arquitectura Frontend Modular en JavaScript Vanilla + Tailwind CSS
 * ==============================================================================
 */

// ==============================================================================
// 1. MÓDULO DE PERSISTENCIA (LocalStorage & Seed Data)
// ==============================================================================
const StorageManager = (() => {
  const KEYS = {
    PRODUCTS: 'smartinv_products',
    SALES: 'smartinv_sales',
    ROLE: 'smartinv_active_role'
  };

  const INITIAL_PRODUCTS = [
    {
      id: 'p-1',
      sku: 'SKU-001',
      name: 'Café Colombiano Especial 500g',
      category: 'Alimentos',
      price: 24500,
      stock: 18,
      minStock: 6
    },
    {
      id: 'p-2',
      sku: 'SKU-002',
      name: 'Aceite de Oliva Extra Virgen 500ml',
      category: 'Despensa',
      price: 32000,
      stock: 3, // ALERTA: Stock bajo
      minStock: 5
    },
    {
      id: 'p-3',
      sku: 'SKU-003',
      name: 'Arroz Diana Premium 1kg',
      category: 'Alimentos',
      price: 4900,
      stock: 45,
      minStock: 10
    },
    {
      id: 'p-4',
      sku: 'SKU-004',
      name: 'Leche Entera Alquería 1L',
      category: 'Lácteos',
      price: 5200,
      stock: 2, // ALERTA CRÍTICA
      minStock: 8
    },
    {
      id: 'p-5',
      sku: 'SKU-005',
      name: 'Jabón Líquido Antibacterial 500ml',
      category: 'Aseo Personal',
      price: 12900,
      stock: 14,
      minStock: 5
    },
    {
      id: 'p-6',
      sku: 'SKU-006',
      name: 'Detergente en Polvo 2kg Multiuso',
      category: 'Aseo Hogar',
      price: 27500,
      stock: 4, // ALERTA: Stock bajo
      minStock: 6
    },
    {
      id: 'p-7',
      sku: 'SKU-007',
      name: 'Chocolate de Mesa Tradicional 500g',
      category: 'Alimentos',
      price: 8500,
      stock: 0, // ALERTA: Agotado
      minStock: 5
    },
    {
      id: 'p-8',
      sku: 'SKU-008',
      name: 'Papel Higiénico Familia 4 Rollos',
      category: 'Aseo Hogar',
      price: 9800,
      stock: 22,
      minStock: 8
    },
    {
      id: 'p-9',
      sku: 'SKU-009',
      name: 'Galletas ChocoChips Familiar',
      category: 'Snacks',
      price: 6500,
      stock: 30,
      minStock: 10
    },
    {
      id: 'p-10',
      sku: 'SKU-010',
      name: 'Atún en Lomitos con Aceite 160g',
      category: 'Enlatados',
      price: 7900,
      stock: 5, // ALERTA: En el límite
      minStock: 8
    }
  ];

  const INITIAL_SALES = [
    {
      id: 'VTA-1001',
      date: new Date(Date.now() - 3600000 * 3).toISOString(),
      cashier: 'Administrador General',
      paymentMethod: 'EFECTIVO',
      items: [
        { id: 'p-1', sku: 'SKU-001', name: 'Café Colombiano Especial 500g', price: 24500, quantity: 2, subtotal: 49000 },
        { id: 'p-3', sku: 'SKU-003', name: 'Arroz Diana Premium 1kg', price: 4900, quantity: 1, subtotal: 4900 }
      ],
      subtotal: 45294,
      tax: 8606,
      total: 53900
    },
    {
      id: 'VTA-1002',
      date: new Date(Date.now() - 3600000 * 1.5).toISOString(),
      cashier: 'Cajero Principal',
      paymentMethod: 'TARJETA',
      items: [
        { id: 'p-5', sku: 'SKU-005', name: 'Jabón Líquido Antibacterial 500ml', price: 12900, quantity: 1, subtotal: 12900 },
        { id: 'p-8', sku: 'SKU-008', name: 'Papel Higiénico Familia 4 Rollos', price: 9800, quantity: 1, subtotal: 9800 }
      ],
      subtotal: 19076,
      tax: 3624,
      total: 22700
    }
  ];

  function init() {
    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    }
    if (!localStorage.getItem(KEYS.SALES)) {
      localStorage.setItem(KEYS.SALES, JSON.stringify(INITIAL_SALES));
    }
    if (!localStorage.getItem(KEYS.ROLE)) {
      localStorage.setItem(KEYS.ROLE, 'admin');
    }
  }

  function getProducts() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.PRODUCTS)) || [];
    } catch (e) {
      console.error('Error al leer productos:', e);
      return [];
    }
  }

  function saveProducts(products) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  }

  function getSales() {
    try {
      return JSON.parse(localStorage.getItem(KEYS.SALES)) || [];
    } catch (e) {
      console.error('Error al leer ventas:', e);
      return [];
    }
  }

  function saveSales(sales) {
    localStorage.setItem(KEYS.SALES, JSON.stringify(sales));
  }

  function getRole() {
    return localStorage.getItem(KEYS.ROLE) || 'admin';
  }

  function saveRole(role) {
    localStorage.setItem(KEYS.ROLE, role);
  }

  function resetToDefaults() {
    if (confirm('¿Deseas restablecer todos los productos y ventas a los datos iniciales de demostración?')) {
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem(KEYS.SALES, JSON.stringify(INITIAL_SALES));
      App.refreshAll();
      NotificationSystem.show('Datos de demostración restablecidos con éxito.', 'info');
    }
  }

  return {
    init,
    getProducts,
    saveProducts,
    getSales,
    saveSales,
    getRole,
    saveRole,
    resetToDefaults
  };
})();


// ==============================================================================
// 2. MÓDULO DE AUTENTICACIÓN Y ROLES (RBAC)
// ==============================================================================
const Auth = (() => {
  let currentRole = 'admin';

  function init() {
    currentRole = StorageManager.getRole();
    const roleSelect = document.getElementById('role-selector');
    if (roleSelect) {
      roleSelect.value = currentRole;
    }
    applyRolePermissions();
  }

  function changeRole(newRole) {
    currentRole = newRole;
    StorageManager.saveRole(newRole);
    applyRolePermissions();
    
    if (newRole === 'cajero') {
      NotificationSystem.show('Modo Cajero activado. Acceso restringido a POS y Ventas.', 'warning');
      App.navigateTo('pos');
    } else {
      NotificationSystem.show('Modo Administrador activado. Acceso total desbloqueado.', 'success');
    }
  }

  function applyRolePermissions() {
    const isCajero = currentRole === 'cajero';
    const restrictionBanner = document.getElementById('cajero-restriction-banner');
    const navBtnDashboard = document.getElementById('nav-btn-dashboard');
    const navBtnInventory = document.getElementById('nav-btn-inventory');

    if (restrictionBanner) {
      restrictionBanner.classList.toggle('hidden', !isCajero);
    }

    if (isCajero) {
      if (navBtnDashboard) navBtnDashboard.classList.add('opacity-40');
      if (navBtnInventory) navBtnInventory.classList.add('opacity-40');
    } else {
      if (navBtnDashboard) navBtnDashboard.classList.remove('opacity-40');
      if (navBtnInventory) navBtnInventory.classList.remove('opacity-40');
    }
  }

  function canAccess(section) {
    if (currentRole === 'admin') return true;
    if (currentRole === 'cajero') {
      return section === 'pos' || section === 'sales';
    }
    return false;
  }

  function getCurrentRole() {
    return currentRole;
  }

  return {
    init,
    changeRole,
    canAccess,
    getCurrentRole
  };
})();


// ==============================================================================
// 3. SISTEMA DE NOTIFICACIONES TOAST (CON TAILWIND)
// ==============================================================================
const NotificationSystem = (() => {
  function show(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'pointer-events-auto flex items-center space-x-3 p-4 rounded-2xl shadow-2xl text-xs font-bold border transition-all duration-300 transform translate-y-2 opacity-0 bg-slate-900 text-white';

    let iconSvg = '';
    if (type === 'success') {
      toast.classList.add('border-emerald-500/50');
      iconSvg = '<svg width="20" height="20" class="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else if (type === 'warning') {
      toast.classList.add('border-amber-500/50');
      iconSvg = '<svg width="20" height="20" class="w-5 h-5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>';
    } else if (type === 'error') {
      toast.classList.add('border-rose-500/50');
      iconSvg = '<svg width="20" height="20" class="w-5 h-5 text-rose-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    } else {
      toast.classList.add('border-slate-700');
      iconSvg = '<svg width="20" height="20" class="w-5 h-5 text-sky-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
    }

    toast.innerHTML = `
      ${iconSvg}
      <div class="flex-1">${message}</div>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-4');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  return { show };
})();


// ==============================================================================
// 4. MÓDULO DASHBOARD & ANALÍTICA
// ==============================================================================
const DashboardModule = (() => {
  function render() {
    const products = StorageManager.getProducts();
    const sales = StorageManager.getSales();

    const todayStr = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.date.startsWith(todayStr));

    const totalIncome = todaySales.reduce((acc, curr) => acc + curr.total, 0);
    const totalTransactions = todaySales.length;

    const totalProductsCount = products.length;
    const totalUnitsCount = products.reduce((acc, curr) => acc + (curr.stock || 0), 0);

    const lowStockProducts = products.filter(p => p.stock <= p.minStock);

    document.getElementById('kpi-today-income').textContent = formatCurrency(totalIncome);
    document.getElementById('kpi-today-sales-count').textContent = totalTransactions;
    document.getElementById('kpi-total-products').textContent = totalProductsCount;
    document.getElementById('kpi-total-units').textContent = `${totalUnitsCount} unidades en almacén`;
    document.getElementById('kpi-low-stock-count').textContent = lowStockProducts.length;

    const alertsBadge = document.getElementById('badge-total-alerts');
    if (alertsBadge) {
      alertsBadge.textContent = `${lowStockProducts.length} producto${lowStockProducts.length === 1 ? '' : 's'} requieren atención`;
      alertsBadge.className = lowStockProducts.length > 0 
        ? 'px-3 py-1 text-xs font-bold rounded-full bg-amber-100 text-amber-800 border border-amber-200' 
        : 'px-3 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200';
    }

    const navBadgeAlerts = document.getElementById('nav-badge-alerts');
    if (navBadgeAlerts) {
      if (lowStockProducts.length > 0) {
        navBadgeAlerts.textContent = lowStockProducts.length;
        navBadgeAlerts.classList.remove('hidden');
      } else {
        navBadgeAlerts.classList.add('hidden');
      }
    }

    renderAlertsTable(lowStockProducts);
  }

  function renderAlertsTable(alertProducts) {
    const tbody = document.getElementById('dashboard-alerts-tbody');
    if (!tbody) return;

    if (alertProducts.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-semibold">
            <svg width="32" height="32" class="w-8 h-8 mx-auto text-emerald-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            ¡Excelente! Todos los productos cuentan con niveles de stock óptimos sobre sus umbrales mínimos.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = alertProducts.map(p => {
      const isOut = p.stock === 0;
      const deficit = p.minStock - p.stock;
      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100 text-slate-700">
          <td class="py-3 px-4 font-mono font-bold text-xs text-slate-600">${p.sku}</td>
          <td class="py-3 px-4 font-bold text-slate-900">${p.name}</td>
          <td class="py-3 px-4 text-xs">
            <span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-semibold">${p.category}</span>
          </td>
          <td class="py-3 px-4 text-center">
            <span class="font-black ${isOut ? 'text-rose-600' : 'text-amber-600'} text-sm">${p.stock}</span>
          </td>
          <td class="py-3 px-4 text-center text-xs font-bold text-slate-500">${p.minStock}</td>
          <td class="py-3 px-4 text-center">
            <span class="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">-${deficit > 0 ? deficit : 0} uds</span>
          </td>
          <td class="py-3 px-4 text-center">
            ${isOut 
              ? '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200">AGOTADO</span>' 
              : '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200">STOCK BAJO</span>'}
          </td>
          <td class="py-3 px-4 text-right">
            <button onclick="InventoryModule.quickRestock('${p.id}', 10)" 
                    class="inline-flex items-center space-x-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 shadow-xs transition">
              <svg width="14" height="14" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              <span>+10 Uds</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  return { render };
})();


// ==============================================================================
// 5. MÓDULO INVENTARIO (CRUD COMPLETO CON TAILWIND)
// ==============================================================================
const InventoryModule = (() => {
  let searchTerm = '';
  let selectedCategory = 'ALL';
  let selectedStockFilter = 'ALL';

  function render() {
    const products = StorageManager.getProducts();
    const categories = Array.from(new Set(products.map(p => p.category)));

    updateCategoryFilterOptions(categories);

    const filtered = products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      
      let matchStock = true;
      if (selectedStockFilter === 'LOW') {
        matchStock = p.stock <= p.minStock;
      } else if (selectedStockFilter === 'OK') {
        matchStock = p.stock > p.minStock;
      } else if (selectedStockFilter === 'OUT') {
        matchStock = p.stock === 0;
      }

      return matchSearch && matchCat && matchStock;
    });

    const tbody = document.getElementById('inventory-table-tbody');
    const countLabel = document.getElementById('inventory-count-label');

    if (countLabel) {
      countLabel.textContent = `Mostrando ${filtered.length} de ${products.length} productos registrados`;
    }

    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-semibold">
            <svg width="32" height="32" class="w-8 h-8 mx-auto text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            No se encontraron productos que coincidan con los criterios de búsqueda.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(p => {
      let badgeHtml = '';
      if (p.stock === 0) {
        badgeHtml = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200">Agotado</span>';
      } else if (p.stock <= p.minStock) {
        badgeHtml = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200">Por agotarse</span>';
      } else {
        badgeHtml = '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200">Óptimo</span>';
      }

      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100">
          <td class="py-3.5 px-4 font-mono font-bold text-xs text-slate-700">${p.sku}</td>
          <td class="py-3.5 px-4 font-bold text-slate-900">${p.name}</td>
          <td class="py-3.5 px-4 text-xs">
            <span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-bold">${p.category}</span>
          </td>
          <td class="py-3.5 px-4 text-right font-black text-slate-900">${formatCurrency(p.price)}</td>
          <td class="py-3.5 px-4 text-center font-black ${p.stock <= p.minStock ? 'text-amber-600' : 'text-slate-800'}">${p.stock}</td>
          <td class="py-3.5 px-4 text-center text-xs font-bold text-slate-500">${p.minStock}</td>
          <td class="py-3.5 px-4 text-center">${badgeHtml}</td>
          <td class="py-3.5 px-4 text-center">
            <div class="inline-flex items-center space-x-1.5">
              <button onclick="InventoryModule.quickRestock('${p.id}', 5)" title="Reabastecer +5 unidades"
                      class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              </button>
              <button onclick="InventoryModule.openEditModal('${p.id}')" title="Editar producto"
                      class="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              </button>
              <button onclick="InventoryModule.deleteProduct('${p.id}')" title="Eliminar producto"
                      class="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition">
                <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function updateCategoryFilterOptions(categories) {
    const select = document.getElementById('inventory-category-filter');
    if (!select) return;

    const currentVal = select.value;
    select.innerHTML = '<option value="ALL">Todas las Categorías</option>' +
      categories.map(c => `<option value="${c}" ${c === currentVal ? 'selected' : ''}>${c}</option>`).join('');
  }

  function handleSearch(val) {
    searchTerm = val;
    render();
  }

  function handleCategoryFilter(val) {
    selectedCategory = val;
    render();
  }

  function handleStockFilter(val) {
    selectedStockFilter = val;
    render();
  }

  function openCreateModal() {
    if (!Auth.canAccess('inventory')) {
      NotificationSystem.show('No tienes permisos de Administrador para modificar el inventario.', 'error');
      return;
    }
    document.getElementById('modal-product-title').textContent = 'Nuevo Producto';
    document.getElementById('prod-id').value = '';
    document.getElementById('prod-sku').value = 'SKU-' + Math.floor(100 + Math.random() * 900);
    document.getElementById('prod-name').value = '';
    document.getElementById('prod-category').value = '';
    document.getElementById('prod-price').value = '';
    document.getElementById('prod-stock').value = '';
    document.getElementById('prod-min-stock').value = '5';
    
    document.getElementById('modal-product').classList.remove('hidden');
    document.getElementById('prod-name').focus();
  }

  function openEditModal(productId) {
    if (!Auth.canAccess('inventory')) {
      NotificationSystem.show('No tienes permisos de Administrador para modificar el inventario.', 'error');
      return;
    }
    const products = StorageManager.getProducts();
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    document.getElementById('modal-product-title').textContent = 'Editar Producto';
    document.getElementById('prod-id').value = prod.id;
    document.getElementById('prod-sku').value = prod.sku;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-stock').value = prod.stock;
    document.getElementById('prod-min-stock').value = prod.minStock;

    document.getElementById('modal-product').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modal-product').classList.add('hidden');
  }

  function saveProduct(event) {
    event.preventDefault();
    if (!Auth.canAccess('inventory')) {
      NotificationSystem.show('Acción denegada por permisos RBAC.', 'error');
      return;
    }

    const id = document.getElementById('prod-id').value;
    const sku = document.getElementById('prod-sku').value.trim();
    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-category').value.trim() || 'General';
    const price = parseFloat(document.getElementById('prod-price').value) || 0;
    const stock = parseInt(document.getElementById('prod-stock').value, 10) || 0;
    const minStock = parseInt(document.getElementById('prod-min-stock').value, 10) || 1;

    let products = StorageManager.getProducts();

    if (id) {
      products = products.map(p => {
        if (p.id === id) {
          return { ...p, sku, name, category, price, stock, minStock };
        }
        return p;
      });
      NotificationSystem.show(`Producto "${name}" actualizado con éxito.`, 'success');
    } else {
      const newProd = {
        id: 'p-' + Date.now(),
        sku,
        name,
        category,
        price,
        stock,
        minStock
      };
      products.push(newProd);
      NotificationSystem.show(`Producto "${name}" agregado al inventario.`, 'success');
    }

    StorageManager.saveProducts(products);
    closeModal();
    App.refreshAll();
  }

  function deleteProduct(productId) {
    if (!Auth.canAccess('inventory')) {
      NotificationSystem.show('No tienes permisos para eliminar productos.', 'error');
      return;
    }

    const products = StorageManager.getProducts();
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    if (confirm(`¿Estás seguro de eliminar "${prod.name}" (${prod.sku}) del catálogo?`)) {
      const updated = products.filter(p => p.id !== productId);
      StorageManager.saveProducts(updated);
      NotificationSystem.show(`Producto eliminado correctamente.`, 'warning');
      App.refreshAll();
    }
  }

  function quickRestock(productId, amountToAdd = 5) {
    const products = StorageManager.getProducts();
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    prod.stock += amountToAdd;
    StorageManager.saveProducts(products);
    NotificationSystem.show(`Reabastecido: +${amountToAdd} unidades agregadas a "${prod.name}". Nuevo stock: ${prod.stock}`, 'success');
    App.refreshAll();
  }

  return {
    render,
    handleSearch,
    handleCategoryFilter,
    handleStockFilter,
    openCreateModal,
    openEditModal,
    closeModal,
    saveProduct,
    deleteProduct,
    quickRestock
  };
})();


// ==============================================================================
// 6. MÓDULO PUNTO DE VENTA (POS)
// ==============================================================================
const POSModule = (() => {
  let cart = [];
  let searchTerm = '';
  let selectedCategory = 'ALL';
  let selectedPaymentMethod = 'EFECTIVO';

  function render() {
    renderProductGrid();
    renderCart();
  }

  function renderProductGrid() {
    const products = StorageManager.getProducts();
    const categories = ['ALL', ...Array.from(new Set(products.map(p => p.category)))];

    const chipsContainer = document.getElementById('pos-category-chips');
    if (chipsContainer) {
      chipsContainer.innerHTML = categories.map(cat => {
        const isActive = cat === selectedCategory;
        const label = cat === 'ALL' ? 'Todos' : cat;
        return `
          <button onclick="POSModule.filterByCategory('${cat}')" 
                  class="px-3 py-1 text-xs font-bold rounded-xl whitespace-nowrap transition border ${
                    isActive 
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }">
            ${label}
          </button>
        `;
      }).join('');
    }

    const filtered = products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchSearch && matchCat;
    });

    const countLabel = document.getElementById('pos-products-count');
    if (countLabel) {
      countLabel.textContent = `${filtered.length} productos`;
    }

    const grid = document.getElementById('pos-products-grid');
    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-12 text-center text-slate-400 text-xs font-bold">
          <svg width="32" height="32" class="w-8 h-8 mx-auto text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          No hay productos disponibles para este criterio de búsqueda.
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(p => {
      const isOut = p.stock <= 0;
      const isLow = p.stock <= p.minStock;

      return `
        <div onclick="${isOut ? '' : `POSModule.addToCart('${p.id}')`}" 
             class="group relative bg-white rounded-2xl p-4 border transition-all text-left flex flex-col justify-between ${
               isOut 
                 ? 'opacity-60 cursor-not-allowed border-dashed border-rose-200 bg-rose-50/20' 
                 : 'border-slate-200 hover:border-emerald-500 hover:shadow-lg cursor-pointer hover:-translate-y-0.5'
             }">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-[10px] font-mono font-bold text-slate-400 group-hover:text-emerald-600 transition">${p.sku}</span>
              ${isOut 
                ? '<span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">Agotado</span>' 
                : isLow 
                  ? `<span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">${p.stock} disp.</span>` 
                  : `<span class="text-[10px] font-bold text-slate-500">${p.stock} disp.</span>`
              }
            </div>
            
            <div class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-600 flex items-center justify-center mb-2.5 transition">
              <svg width="20" height="20" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            </div>

            <h4 class="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-emerald-700 transition">${p.name}</h4>
          </div>

          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs font-black text-slate-900">${formatCurrency(p.price)}</span>
            <button class="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-emerald-600 text-slate-600 group-hover:text-white flex items-center justify-center transition shadow-xs">
              <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function handleSearch(val) {
    searchTerm = val;
    renderProductGrid();
  }

  function filterByCategory(cat) {
    selectedCategory = cat;
    renderProductGrid();
  }

  function addToCart(productId) {
    const products = StorageManager.getProducts();
    const product = products.find(p => p.id === productId);

    if (!product || product.stock <= 0) {
      NotificationSystem.show('Producto sin existencias disponibles.', 'error');
      return;
    }

    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
      if (cartItem.quantity + 1 > product.stock) {
        NotificationSystem.show(`Stock insuficiente. Solo hay ${product.stock} unidades de "${product.name}".`, 'warning');
        return;
      }
      cartItem.quantity += 1;
      cartItem.subtotal = cartItem.quantity * cartItem.price;
    } else {
      cart.push({
        id: product.id,
        sku: product.sku,
        name: product.name,
        price: product.price,
        quantity: 1,
        subtotal: product.price
      });
    }

    renderCart();
  }

  function updateQuantity(productId, delta) {
    const products = StorageManager.getProducts();
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);

    if (!cartItem) return;

    const newQty = cartItem.quantity + delta;

    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }

    if (product && newQty > product.stock) {
      NotificationSystem.show(`No puedes superar el stock físico disponible (${product.stock} unidades).`, 'warning');
      return;
    }

    cartItem.quantity = newQty;
    cartItem.subtotal = cartItem.quantity * cartItem.price;
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
  }

  function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    renderCart();
    NotificationSystem.show('Ticket vaciado.', 'info');
  }

  function renderCart() {
    const container = document.getElementById('pos-cart-items-container');
    const checkoutBtn = document.getElementById('pos-checkout-btn');
    const navBadgeCart = document.getElementById('nav-badge-cart');

    const totalItemsCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

    if (navBadgeCart) {
      if (totalItemsCount > 0) {
        navBadgeCart.textContent = totalItemsCount;
        navBadgeCart.classList.remove('hidden');
      } else {
        navBadgeCart.classList.add('hidden');
      }
    }

    const totalAmount = cart.reduce((acc, curr) => acc + curr.subtotal, 0);
    const subtotalNet = Math.round(totalAmount / 1.19);
    const taxAmount = totalAmount - subtotalNet;

    document.getElementById('pos-subtotal').textContent = formatCurrency(subtotalNet);
    document.getElementById('pos-tax').textContent = formatCurrency(taxAmount);
    document.getElementById('pos-total').textContent = formatCurrency(totalAmount);

    if (checkoutBtn) {
      checkoutBtn.disabled = cart.length === 0;
    }

    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
          <div class="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 mb-3">
            <svg width="28" height="28" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
          </div>
          <p class="text-xs font-bold text-slate-600">Carrito de Venta Vacío</p>
          <p class="text-[11px] text-slate-400 mt-1">Selecciona productos del catálogo para armar el ticket.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = cart.map(item => `
      <div class="py-2.5 flex items-center justify-between text-xs">
        <div class="flex-1 pr-2">
          <div class="font-bold text-slate-800 line-clamp-1">${item.name}</div>
          <div class="text-[11px] text-slate-400 font-mono">${item.sku} • ${formatCurrency(item.price)} c/u</div>
        </div>

        <div class="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl">
          <button onclick="POSModule.updateQuantity('${item.id}', -1)" class="w-5 h-5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center font-black text-xs shadow-xs">
            -
          </button>
          <span class="w-6 text-center font-black text-slate-800 text-xs">${item.quantity}</span>
          <button onclick="POSModule.updateQuantity('${item.id}', 1)" class="w-5 h-5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 flex items-center justify-center font-black text-xs shadow-xs">
            +
          </button>
        </div>

        <div class="w-20 text-right font-black text-slate-800 pl-2">
          ${formatCurrency(item.subtotal)}
        </div>

        <button onclick="POSModule.removeFromCart('${item.id}')" class="text-slate-300 hover:text-rose-500 transition ml-2 p-1">
          <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
    `).join('');
  }

  function openCheckoutModal() {
    if (cart.length === 0) return;

    const total = cart.reduce((acc, curr) => acc + curr.subtotal, 0);
    const totalItems = cart.reduce((acc, curr) => acc + curr.quantity, 0);

    document.getElementById('checkout-modal-total').textContent = formatCurrency(total);
    document.getElementById('checkout-modal-items-count').textContent = `${totalItems} artículos en el ticket`;
    
    setPaymentMethod('EFECTIVO');
    
    const cashInput = document.getElementById('checkout-cash-received');
    cashInput.value = total;
    calculateChange();

    document.getElementById('modal-checkout').classList.remove('hidden');
  }

  function closeCheckoutModal() {
    document.getElementById('modal-checkout').classList.add('hidden');
  }

  function setPaymentMethod(method) {
    selectedPaymentMethod = method;
    const btns = document.querySelectorAll('.pay-method-btn');
    btns.forEach(b => {
      b.classList.remove('border-emerald-500', 'bg-emerald-50', 'text-emerald-700');
      b.classList.add('border-slate-200', 'bg-white', 'text-slate-700');
    });

    const cashFields = document.getElementById('checkout-cash-fields');
    if (method === 'EFECTIVO') {
      document.getElementById('pay-btn-cash').classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-700');
      if (cashFields) cashFields.classList.remove('hidden');
    } else if (method === 'TARJETA') {
      document.getElementById('pay-btn-card').classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-700');
      if (cashFields) cashFields.classList.add('hidden');
    } else {
      document.getElementById('pay-btn-qr').classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-700');
      if (cashFields) cashFields.classList.add('hidden');
    }
  }

  function calculateChange() {
    const total = cart.reduce((acc, curr) => acc + curr.subtotal, 0);
    const received = parseFloat(document.getElementById('checkout-cash-received').value) || 0;
    const change = received - total;

    const changeLabel = document.getElementById('checkout-cash-change');
    if (changeLabel) {
      if (change >= 0) {
        changeLabel.textContent = formatCurrency(change);
        changeLabel.className = 'text-sm font-black text-emerald-700';
      } else {
        changeLabel.textContent = `Faltan: ${formatCurrency(Math.abs(change))}`;
        changeLabel.className = 'text-sm font-black text-rose-600';
      }
    }
  }

  function processSale() {
    if (cart.length === 0) return;

    let products = StorageManager.getProducts();

    for (const item of cart) {
      const prod = products.find(p => p.id === item.id);
      if (!prod || prod.stock < item.quantity) {
        NotificationSystem.show(`Error crítico: Stock insuficiente para "${item.name}". Existencia: ${prod ? prod.stock : 0}`, 'error');
        return;
      }
    }

    products = products.map(prod => {
      const soldItem = cart.find(ci => ci.id === prod.id);
      if (soldItem) {
        return {
          ...prod,
          stock: prod.stock - soldItem.quantity
        };
      }
      return prod;
    });

    StorageManager.saveProducts(products);

    const totalAmount = cart.reduce((acc, curr) => acc + curr.subtotal, 0);
    const subtotalNet = Math.round(totalAmount / 1.19);
    const taxAmount = totalAmount - subtotalNet;
    const saleId = 'VTA-' + Math.floor(1000 + Math.random() * 9000);
    const saleDate = new Date().toISOString();
    const cashierName = Auth.getCurrentRole() === 'admin' ? 'Administrador General' : 'Cajero de Turno';

    const newSale = {
      id: saleId,
      date: saleDate,
      cashier: cashierName,
      paymentMethod: selectedPaymentMethod,
      items: [...cart],
      subtotal: subtotalNet,
      tax: taxAmount,
      total: totalAmount
    };

    const sales = StorageManager.getSales();
    sales.unshift(newSale);
    StorageManager.saveSales(sales);

    showReceiptModal(newSale);

    cart = [];
    closeCheckoutModal();
    renderCart();
    App.refreshAll();

    NotificationSystem.show(`¡Venta ${saleId} registrada exitosamente! Stock físico actualizado.`, 'success', 4500);
  }

  function showReceiptModal(sale) {
    document.getElementById('receipt-id').textContent = '#' + sale.id;
    document.getElementById('receipt-date').textContent = new Date(sale.date).toLocaleString('es-CO');
    document.getElementById('receipt-cashier').textContent = sale.cashier;
    document.getElementById('receipt-payment-method').textContent = sale.paymentMethod;

    const itemsTbody = document.getElementById('receipt-items-tbody');
    if (itemsTbody) {
      itemsTbody.innerHTML = sale.items.map(item => `
        <tr class="py-1">
          <td class="py-1">
            <span class="font-bold">${item.quantity}x</span> ${item.name}
          </td>
          <td class="py-1 text-right font-bold">${formatCurrency(item.subtotal)}</td>
        </tr>
      `).join('');
    }

    document.getElementById('receipt-subtotal').textContent = formatCurrency(sale.subtotal);
    document.getElementById('receipt-tax').textContent = formatCurrency(sale.tax);
    document.getElementById('receipt-total').textContent = formatCurrency(sale.total);

    document.getElementById('modal-receipt').classList.remove('hidden');
  }

  return {
    render,
    handleSearch,
    filterByCategory,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    openCheckoutModal,
    closeCheckoutModal,
    setPaymentMethod,
    calculateChange,
    processSale,
    showReceiptModal
  };
})();


// ==============================================================================
// 7. MÓDULO HISTORIAL DE VENTAS
// ==============================================================================
const SalesHistoryModule = (() => {
  function render() {
    const sales = StorageManager.getSales();
    const tbody = document.getElementById('sales-history-tbody');
    const badge = document.getElementById('sales-total-recorded-badge');

    if (badge) {
      badge.textContent = `${sales.length} transacciones registradas`;
    }

    if (!tbody) return;

    if (sales.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="py-10 text-center text-slate-400 text-xs font-bold">
            <svg width="32" height="32" class="w-8 h-8 mx-auto text-slate-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            No se han registrado transacciones de venta todavía.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = sales.map(s => {
      const formattedDate = new Date(s.date).toLocaleString('es-CO', {
        dateStyle: 'short',
        timeStyle: 'short'
      });

      const itemsSummary = s.items.map(i => `${i.quantity}x ${i.name}`).join(', ');

      return `
        <tr class="hover:bg-slate-50/80 transition border-b border-slate-100">
          <td class="py-3.5 px-4 font-mono font-bold text-xs text-slate-900">#${s.id}</td>
          <td class="py-3.5 px-4 text-xs font-semibold text-slate-600">${formattedDate}</td>
          <td class="py-3.5 px-4 text-xs">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold ${
              s.paymentMethod === 'EFECTIVO' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
              s.paymentMethod === 'TARJETA' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
              'bg-cyan-50 text-cyan-700 border border-cyan-200'
            }">
              ${s.paymentMethod}
            </span>
          </td>
          <td class="py-3.5 px-4 text-xs font-semibold text-slate-600 max-w-xs truncate" title="${itemsSummary}">
            ${itemsSummary}
          </td>
          <td class="py-3.5 px-4 text-right text-xs font-bold text-slate-500">${formatCurrency(s.subtotal)}</td>
          <td class="py-3.5 px-4 text-right text-xs font-bold text-slate-500">${formatCurrency(s.tax)}</td>
          <td class="py-3.5 px-4 text-right font-black text-slate-900">${formatCurrency(s.total)}</td>
          <td class="py-3.5 px-4 text-center">
            <button onclick="SalesHistoryModule.reprintTicket('${s.id}')" 
                    title="Ver / Reimprimir Ticket"
                    class="p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition">
              <svg width="16" height="16" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="flex-shrink:0"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function reprintTicket(saleId) {
    const sales = StorageManager.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    POSModule.showReceiptModal(sale);
  }

  return {
    render,
    reprintTicket
  };
})();


// ==============================================================================
// 8. CONTROLADOR PRINCIPAL DE LA APLICACIÓN (SPA Router)
// ==============================================================================
const App = (() => {
  let activeTab = 'dashboard';

  function init() {
    StorageManager.init();
    Auth.init();
    
    if (Auth.getCurrentRole() === 'cajero') {
      navigateTo('pos');
    } else {
      navigateTo('dashboard');
    }

    refreshAll();
  }

  function navigateTo(section) {
    if (!Auth.canAccess(section)) {
      NotificationSystem.show('Acceso restringido: El rol Cajero solo tiene permitido el POS y Registro de Ventas.', 'warning');
      return;
    }

    activeTab = section;

    const sections = ['dashboard', 'inventory', 'pos', 'sales'];
    sections.forEach(sec => {
      const el = document.getElementById(`section-${sec}`);
      if (el) {
        el.classList.toggle('hidden', sec !== section);
      }

      const tabBtn = document.getElementById(`nav-btn-${sec}`);
      if (tabBtn) {
        if (sec === section) {
          tabBtn.className = 'nav-tab active px-3.5 py-2 rounded-xl text-sm font-bold transition-all flex items-center space-x-2 text-white bg-slate-800 border border-slate-700 shadow-md';
        } else {
          tabBtn.className = 'nav-tab px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center space-x-2 text-slate-300 hover:text-white hover:bg-slate-800';
        }
      }
    });

    if (section === 'dashboard') DashboardModule.render();
    if (section === 'inventory') InventoryModule.render();
    if (section === 'pos') POSModule.render();
    if (section === 'sales') SalesHistoryModule.render();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function refreshAll() {
    DashboardModule.render();
    InventoryModule.render();
    POSModule.render();
    SalesHistoryModule.render();
  }

  return {
    init,
    navigateTo,
    refreshAll
  };
})();

// Función auxiliar global
function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(amount);
}

// Iniciar aplicación
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
