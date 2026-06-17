<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT d.id, d.compra_id, d.libro_id, l.titulo,
            u.nombre_completo AS cliente, u.correo,
            d.fecha_descarga, d.ip_descarga, d.user_agent
     FROM descargas d
     INNER JOIN libros l ON l.id = d.libro_id
     INNER JOIN usuarios u ON u.id = d.usuario_id
     ORDER BY d.fecha_descarga DESC'
);

json_response(['success' => true, 'descargas' => $stmt->fetchAll()]);
