CREATE DATABASE IF NOT EXISTS bookkspayfun
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bookkspayfun;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS autorizaciones;
DROP TABLE IF EXISTS ganancias;
DROP TABLE IF EXISTS descargas;
DROP TABLE IF EXISTS compras;
DROP TABLE IF EXISTS libros;
DROP TABLE IF EXISTS generos;
DROP TABLE IF EXISTS configuracion;
DROP TABLE IF EXISTS solicitudes_libros;
DROP TABLE IF EXISTS sesiones_usuario;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre_completo VARCHAR(160) NOT NULL,
  correo VARCHAR(180) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  rol ENUM('cliente', 'admin') NOT NULL DEFAULT 'cliente',
  fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  INDEX idx_usuarios_rol (rol),
  INDEX idx_usuarios_estado (estado)
) ENGINE=InnoDB;

CREATE TABLE sesiones_usuario (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_expiracion DATETIME NOT NULL,
  revocado TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_sesiones_usuario_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_sesiones_usuario_usuario (usuario_id),
  INDEX idx_sesiones_usuario_expira (fecha_expiracion),
  INDEX idx_sesiones_usuario_revocado (revocado)
) ENGINE=InnoDB;

CREATE TABLE generos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre_genero VARCHAR(100) NOT NULL UNIQUE,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE libros (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(180) NOT NULL,
  sinopsis TEXT NOT NULL,
  autor VARCHAR(150) NOT NULL,
  genero_id INT UNSIGNED NOT NULL,
  anio_edicion SMALLINT UNSIGNED NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  portada VARCHAR(255) NOT NULL,
  archivo_pdf VARCHAR(255) NOT NULL,
  estado ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
  fecha_subida TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_libros_genero FOREIGN KEY (genero_id) REFERENCES generos(id),
  CONSTRAINT chk_libros_precio CHECK (precio >= 10 AND precio <= 50),
  INDEX idx_libros_estado (estado),
  INDEX idx_libros_busqueda (titulo, autor, anio_edicion)
) ENGINE=InnoDB;

CREATE TABLE compras (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  libro_id INT UNSIGNED NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  estado ENUM('pendiente', 'autorizada', 'rechazada', 'descargada') NOT NULL DEFAULT 'pendiente',
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_autorizacion DATETIME NULL,
  autorizado_por INT UNSIGNED NULL,
  motivo_rechazo VARCHAR(255) NULL,
  CONSTRAINT fk_compras_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_compras_libro FOREIGN KEY (libro_id) REFERENCES libros(id),
  CONSTRAINT fk_compras_admin FOREIGN KEY (autorizado_por) REFERENCES usuarios(id),
  INDEX idx_compras_estado (estado),
  INDEX idx_compras_usuario (usuario_id),
  INDEX idx_compras_libro (libro_id)
) ENGINE=InnoDB;

CREATE TABLE descargas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  compra_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  libro_id INT UNSIGNED NOT NULL,
  fecha_descarga TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_descarga VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  CONSTRAINT fk_descargas_compra FOREIGN KEY (compra_id) REFERENCES compras(id),
  CONSTRAINT fk_descargas_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_descargas_libro FOREIGN KEY (libro_id) REFERENCES libros(id),
  INDEX idx_descargas_libro (libro_id),
  INDEX idx_descargas_usuario (usuario_id),
  INDEX idx_descargas_fecha (fecha_descarga)
) ENGINE=InnoDB;

CREATE TABLE ganancias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  compra_id INT UNSIGNED NOT NULL UNIQUE,
  libro_id INT UNSIGNED NOT NULL,
  genero_id INT UNSIGNED NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ganancias_compra FOREIGN KEY (compra_id) REFERENCES compras(id),
  CONSTRAINT fk_ganancias_libro FOREIGN KEY (libro_id) REFERENCES libros(id),
  CONSTRAINT fk_ganancias_genero FOREIGN KEY (genero_id) REFERENCES generos(id),
  INDEX idx_ganancias_libro (libro_id),
  INDEX idx_ganancias_genero (genero_id)
) ENGINE=InnoDB;

CREATE TABLE autorizaciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  compra_id INT UNSIGNED NOT NULL,
  admin_id INT UNSIGNED NOT NULL,
  accion ENUM('autorizada', 'rechazada') NOT NULL,
  motivo VARCHAR(255) NULL,
  fecha_autorizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_autorizaciones_compra FOREIGN KEY (compra_id) REFERENCES compras(id),
  CONSTRAINT fk_autorizaciones_admin FOREIGN KEY (admin_id) REFERENCES usuarios(id),
  INDEX idx_autorizaciones_accion (accion)
) ENGINE=InnoDB;

CREATE TABLE configuracion (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  clave VARCHAR(80) NOT NULL UNIQUE,
  valor VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE solicitudes_libros (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  titulo_solicitado VARCHAR(180) NOT NULL,
  autor_sugerido VARCHAR(150) NULL,
  genero_sugerido VARCHAR(100) NULL,
  anio_sugerido SMALLINT UNSIGNED NULL,
  mensaje TEXT NULL,
  estado ENUM('pendiente', 'respondida', 'cerrada') NOT NULL DEFAULT 'pendiente',
  respuesta_admin TEXT NULL,
  respondido_por INT UNSIGNED NULL,
  fecha_solicitud TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta DATETIME NULL,
  CONSTRAINT fk_solicitudes_libros_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT fk_solicitudes_libros_admin FOREIGN KEY (respondido_por) REFERENCES usuarios(id),
  INDEX idx_solicitudes_libros_estado (estado),
  INDEX idx_solicitudes_libros_usuario (usuario_id),
  INDEX idx_solicitudes_libros_fecha (fecha_solicitud)
) ENGINE=InnoDB;

INSERT INTO generos (nombre_genero) VALUES
  ('Educacion'),
  ('Literatura'),
  ('Tecnologia'),
  ('Historia'),
  ('Novela'),
  ('Finanzas'),
  ('Infantil'),
  ('Autoayuda');

INSERT INTO configuracion (clave, valor) VALUES
  ('whatsapp_admin', '525571215229'),
  ('nombre_sitio', 'BooKKSPayFun');

INSERT INTO usuarios (nombre_completo, correo, password, telefono, rol, estado)
VALUES (
  'Administrador BooKKSPayFun',
  'admin@bookkspayfun.local',
  '$2y$10$W7aES66an9E/GEqXcvmN5eSwsGj00lm7h3./akR/rlWES3VerD8Lm',
  '5571215229',
  'admin',
  'activo'
);
