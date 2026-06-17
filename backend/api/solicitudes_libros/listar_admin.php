<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT s.id, s.usuario_id, c.nombre_completo AS cliente, c.correo, c.telefono,
            s.titulo_solicitado, s.autor_sugerido, s.genero_sugerido,
            s.anio_sugerido, s.mensaje, s.estado, s.respuesta_admin,
            s.fecha_solicitud, s.fecha_respuesta,
            a.nombre_completo AS respondido_por_nombre
     FROM solicitudes_libros s
     INNER JOIN usuarios c ON c.id = s.usuario_id
     LEFT JOIN usuarios a ON a.id = s.respondido_por
     ORDER BY FIELD(s.estado, "pendiente", "respondida", "cerrada"), s.fecha_solicitud DESC'
);

json_response(['success' => true, 'solicitudes' => $stmt->fetchAll()]);
