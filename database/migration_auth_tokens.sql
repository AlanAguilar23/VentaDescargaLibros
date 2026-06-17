USE bookkspayfun;

CREATE TABLE IF NOT EXISTS sesiones_usuario (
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
