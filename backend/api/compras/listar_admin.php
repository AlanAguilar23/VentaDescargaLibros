<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT c.id, c.usuario_id, u.nombre_completo AS cliente, u.correo, u.telefono,
            c.libro_id, l.titulo, c.precio, c.estado, c.fecha_solicitud,
            c.fecha_autorizacion, c.motivo_rechazo
     FROM compras c
     INNER JOIN usuarios u ON u.id = c.usuario_id
     INNER JOIN libros l ON l.id = c.libro_id
     ORDER BY FIELD(c.estado, "pendiente", "autorizada", "descargada", "rechazada"), c.fecha_solicitud DESC'
);

json_response(['success' => true, 'compras' => $stmt->fetchAll()]);
