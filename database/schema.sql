-- =============================================================================
-- SMARTINVENTORY PRO - ESQUEMA DE BASE DE DATOS RELACIONAL (MySQL 8.0+)
-- Arquitectura de Datos Normalizada (3FN) para Sector Retail PYME
-- =============================================================================

CREATE DATABASE IF NOT EXISTS smartinventory_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE smartinventory_db;

-- -----------------------------------------------------------------------------
-- 1. TABLA: ROLES (RBAC)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 2. TABLA: USUARIOS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_rol INT NOT NULL,
    nombre_completo VARCHAR(120) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    ultimo_acceso DATETIME NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_roles 
        FOREIGN KEY (id_rol) REFERENCES roles(id_rol) 
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 3. TABLA: CATEGORIAS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NULL,
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 4. TABLA: PRODUCTOS (INVENTARIO)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(40) NOT NULL UNIQUE,
    id_categoria INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT NULL,
    precio_costo DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    precio_venta DECIMAL(12, 2) NOT NULL,
    stock_actual INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 5,
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_productos_categorias 
        FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) 
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_sku (sku),
    INDEX idx_nombre (nombre)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 5. TABLA: VENTAS (CABECERA DE FACTURACIÓN POS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    codigo_ticket VARCHAR(30) NOT NULL UNIQUE,
    id_usuario INT NOT NULL,
    metodo_pago ENUM('EFECTIVO', 'TARJETA', 'TRANSFERENCIA') NOT NULL DEFAULT 'EFECTIVO',
    subtotal DECIMAL(12, 2) NOT NULL,
    iva DECIMAL(12, 2) NOT NULL,
    total DECIMAL(12, 2) NOT NULL,
    monto_recibido DECIMAL(12, 2) NULL,
    cambio_devuelto DECIMAL(12, 2) NULL,
    fecha_venta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ventas_usuarios 
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) 
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_fecha_venta (fecha_venta)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 6. TABLA: DETALLE_VENTAS (LÍNEAS DE FACTURA)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS detalle_ventas (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_venta INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(12, 2) NOT NULL,
    subtotal_linea DECIMAL(12, 2) NOT NULL,
    CONSTRAINT fk_detalle_ventas_venta 
        FOREIGN KEY (id_venta) REFERENCES ventas(id_venta) 
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_detalle_ventas_producto 
        FOREIGN KEY (id_producto) REFERENCES productos(id_producto) 
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 7. TABLA: MOVIMIENTOS_STOCK (KARDEX / AUDITORÍA)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS movimientos_stock (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    id_usuario INT NOT NULL,
    tipo_movimiento ENUM('ENTRADA_COMPRA', 'SALIDA_VENTA', 'AJUSTE_MANUAL') NOT NULL,
    cantidad INT NOT NULL,
    stock_anterior INT NOT NULL,
    stock_posterior INT NOT NULL,
    motivo VARCHAR(255) NULL,
    fecha_movimiento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mov_producto 
        FOREIGN KEY (id_producto) REFERENCES productos(id_producto) 
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_mov_usuario 
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) 
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 8. VISTA ANALÍTICA: ALERTAS TEMPRANAS DE STOCK
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vista_alertas_reabastecimiento AS
SELECT 
    p.id_producto,
    p.sku,
    p.nombre AS producto,
    c.nombre AS categoria,
    p.stock_actual,
    p.stock_minimo,
    (p.stock_minimo - p.stock_actual) AS deficit,
    CASE 
        WHEN p.stock_actual = 0 THEN 'AGOTADO'
        WHEN p.stock_actual <= p.stock_minimo THEN 'STOCK BAJO'
        ELSE 'OPTIMO'
    END AS estado_alerta
FROM productos p
INNER JOIN categorias c ON p.id_categoria = c.id_categoria
WHERE p.stock_actual <= p.stock_minimo AND p.estado = 'ACTIVO'
ORDER BY p.stock_actual ASC;

-- -----------------------------------------------------------------------------
-- 9. DATOS SEMILLA (SEED DATA)
-- -----------------------------------------------------------------------------
INSERT INTO roles (id_rol, nombre, descripcion) VALUES
(1, 'Administrador', 'Control total de inventario, analítica, ventas y usuarios'),
(2, 'Cajero', 'Acceso exclusivo al módulo de Punto de Venta (POS) y cobro');

INSERT INTO usuarios (id_usuario, id_rol, nombre_completo, email, password_hash) VALUES
(1, 1, 'Administrador General', 'admin@smartinventory.com', '$2y$10$e8wF4a1...hash'),
(2, 2, 'Cajero Principal', 'cajero@smartinventory.com', '$2y$10$h9sK2b2...hash');

INSERT INTO categorias (id_categoria, nombre) VALUES
(1, 'Alimentos'),
(2, 'Despensa'),
(3, 'Lácteos'),
(4, 'Aseo Personal'),
(5, 'Aseo Hogar'),
(6, 'Snacks'),
(7, 'Enlatados');

INSERT INTO productos (sku, id_categoria, nombre, precio_costo, precio_venta, stock_actual, stock_minimo) VALUES
('SKU-001', 1, 'Café Colombiano Especial 500g', 18000.00, 24500.00, 18, 6),
('SKU-002', 2, 'Aceite de Oliva Extra Virgen 500ml', 25000.00, 32000.00, 3, 5),
('SKU-003', 1, 'Arroz Diana Premium 1kg', 3600.00, 4900.00, 45, 10),
('SKU-004', 3, 'Leche Entera Alquería 1L', 4100.00, 5200.00, 2, 8),
('SKU-005', 4, 'Jabón Líquido Antibacterial 500ml', 9500.00, 12900.00, 14, 5),
('SKU-006', 5, 'Detergente en Polvo 2kg Multiuso', 21000.00, 27500.00, 4, 6),
('SKU-007', 1, 'Chocolate de Mesa Tradicional 500g', 6200.00, 8500.00, 0, 5),
('SKU-008', 5, 'Papel Higiénico Familia 4 Rollos', 7200.00, 9800.00, 22, 8),
('SKU-009', 6, 'Galletas ChocoChips Familiar', 4800.00, 6500.00, 30, 10),
('SKU-010', 7, 'Atún en Lomitos con Aceite 160g', 5900.00, 7900.00, 5, 8);

