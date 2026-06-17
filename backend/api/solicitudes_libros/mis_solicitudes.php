<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
$user = require_auth('cliente');

$stmt = db()->prepare(
    'SELECT s.id, s.titulo_solicitado, s.autor_sugerido, s.genero_sugerido,
            s.anio_sugerido, s.mensaje, s.estado, s.respuesta_admin,
            s.fecha_solicitud, s.fecha_respuesta,
            u.nombre_completo AS respondido_por_nombre
     FROM solicitudes_libros s
     LEFT JOIN usuarios u ON u.id = s.respondido_por
     WHERE s.usuario_id = ?
     ORDER BY s.fecha_solicitud DESC'
);
$stmt->execute([(int) $user['id']]);

json_response(['success' => true, 'solicitudes' => $stmt->fetchAll()]);
