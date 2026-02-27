-- Script SQL para Avícola Renzos (MySQL)

CREATE DATABASE IF NOT EXISTS avicola_renzos;
USE avicola_renzos;

-- Tabla de Roles
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

-- Tabla de Usuarios
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Tabla de Módulos (Aplicaciones Principales)
CREATE TABLE modulos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    icon VARCHAR(50), -- Nombre del icono (ej: 'Wallet', 'Layers')
    path VARCHAR(100) NOT NULL,
    orden INT DEFAULT 0
);

-- Tabla de Submódulos (Opciones de detalle)
CREATE TABLE submodulos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modulo_id INT,
    nombre VARCHAR(100) NOT NULL,
    path VARCHAR(100) NOT NULL,
    orden INT DEFAULT 0,
    FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE
);

-- Tabla de Permisos (RBAC)
CREATE TABLE permisos (
    role_id INT,
    modulo_id INT,
    PRIMARY KEY (role_id, modulo_id),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE
);

-- Tabla de Caja
CREATE TABLE caja (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('ingreso', 'egreso') NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    descripcion TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    usuario_id INT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de Bandejas
CREATE TABLE bandejas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('entrada', 'salida') NOT NULL,
    cantidad INT NOT NULL,
    cliente_proveedor VARCHAR(255),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    usuario_id INT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Datos Iniciales
INSERT INTO roles (nombre) VALUES ('Administrador'), ('Operador');

INSERT INTO modulos (nombre, icon, path, orden) VALUES 
('Caja', 'Wallet', '/caja', 1),
('Bandejas', 'Layers', '/bandejas', 2),
('Usuarios', 'Users', '/usuarios', 3);

INSERT INTO submodulos (modulo_id, nombre, path, orden) VALUES 
(1, 'Movimientos', '/caja/movimientos', 1),
(1, 'Cierre Diario', '/caja/cierre', 2),
(2, 'Stock Actual', '/bandejas/stock', 1),
(2, 'Registrar Movimiento', '/bandejas/registro', 2);

-- Permisos para Admin (Todos)
INSERT INTO permisos (role_id, modulo_id) VALUES (1, 1), (1, 2), (1, 3);
-- Permisos para Operador (Caja y Bandejas)
INSERT INTO permisos (role_id, modulo_id) VALUES (2, 1), (2, 2);
