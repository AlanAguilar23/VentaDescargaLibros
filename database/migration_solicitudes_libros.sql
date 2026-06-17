USE bookkspayfun;

UPDATE configuracion
SET valor = '525571215229'
WHERE clave = 'whatsapp_admin';

UPDATE usuarios
SET telefono = '5571215229'
WHERE correo = 'admin@bookkspayfun.local';

CREATE TABLE IF NOT EXISTS solicitudes_libros (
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
