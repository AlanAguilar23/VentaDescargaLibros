<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
require_auth('admin');

$data = request_data();
$id = (int) ($data['id'] ?? 0);
$estado = clean_text($data['estado'] ?? 'inactivo', 20);

if ($id <= 0 || !in_array($estado, ['activo', 'inactivo'], true)) {
    json_response(['success' => false, 'message' => 'Datos no validos para actualizar el estado.'], 422);
}

$stmt = db()->prepare('UPDATE libros SET estado = ? WHERE id = ?');
$stmt->execute([$estado, $id]);

json_response(['success' => true, 'message' => 'Estado del libro actualizado.']);
