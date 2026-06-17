<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
$user = require_auth('cliente');

$stmt = db()->prepare(
    'SELECT c.id, c.libro_id, l.titulo, l.autor, g.nombre_genero AS genero,
            c.precio, c.estado, c.fecha_solicitud, c.fecha_autorizacion, c.motivo_rechazo
     FROM compras c
     INNER JOIN libros l ON l.id = c.libro_id
     INNER JOIN generos g ON g.id = l.genero_id
     WHERE c.usuario_id = ?
     ORDER BY c.fecha_solicitud DESC'
);
$stmt->execute([(int) $user['id']]);

json_response(['success' => true, 'compras' => $stmt->fetchAll()]);
