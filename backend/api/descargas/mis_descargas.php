<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
$user = require_auth('cliente');

$stmt = db()->prepare(
    'SELECT d.compra_id, d.libro_id, l.titulo,
            MAX(d.fecha_descarga) AS ultima_descarga,
            COUNT(*) AS total_descargas
     FROM descargas d
     INNER JOIN libros l ON l.id = d.libro_id
     WHERE d.usuario_id = ?
     GROUP BY d.compra_id, d.libro_id, l.titulo
     ORDER BY ultima_descarga DESC'
);
$stmt->execute([(int) $user['id']]);

json_response(['success' => true, 'descargas' => $stmt->fetchAll()]);
