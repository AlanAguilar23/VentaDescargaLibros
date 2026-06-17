<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT u.id, u.nombre_completo, u.correo, u.telefono, u.fecha_registro,
            COUNT(DISTINCT c.id) AS compras_realizadas,
            COUNT(d.id) AS descargas_realizadas
     FROM usuarios u
     LEFT JOIN compras c ON c.usuario_id = u.id
     LEFT JOIN descargas d ON d.usuario_id = u.id
     WHERE u.rol = "cliente"
     GROUP BY u.id, u.nombre_completo, u.correo, u.telefono, u.fecha_registro
     ORDER BY u.fecha_registro DESC'
);

json_response(['success' => true, 'clientes' => $stmt->fetchAll()]);
