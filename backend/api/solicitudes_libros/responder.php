<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
$admin = require_auth('admin');

$data = request_data();
$id = (int) ($data['id'] ?? 0);
$respuesta = clean_long_text($data['respuesta_admin'] ?? '', 2000);
$estado = clean_text($data['estado'] ?? 'respondida', 20);

if ($id <= 0) {
    json_response(['success' => false, 'message' => 'ID de solicitud no valido.'], 422);
}

if ($respuesta === '') {
    json_response(['success' => false, 'message' => 'Escribe una respuesta para el cliente.'], 422);
}

if (!in_array($estado, ['respondida', 'cerrada'], true)) {
    $estado = 'respondida';
}

$stmt = db()->prepare(
    'UPDATE solicitudes_libros
     SET estado = ?, respuesta_admin = ?, respondido_por = ?, fecha_respuesta = NOW()
     WHERE id = ?'
);
$stmt->execute([$estado, $respuesta, (int) $admin['id'], $id]);

if ($stmt->rowCount() === 0) {
    json_response(['success' => false, 'message' => 'Solicitud no encontrada.'], 404);
}

json_response(['success' => true, 'message' => 'Respuesta enviada al cliente.']);
