<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
$user = require_auth('cliente');

$data = request_data();
$titulo = clean_text($data['titulo_solicitado'] ?? '', 180);
$autor = clean_text($data['autor_sugerido'] ?? '', 150);
$genero = clean_text($data['genero_sugerido'] ?? '', 100);
$anio = isset($data['anio_sugerido']) && $data['anio_sugerido'] !== '' ? (int) $data['anio_sugerido'] : null;
$mensaje = clean_long_text($data['mensaje'] ?? '', 2000);

if ($titulo === '') {
    json_response(['success' => false, 'message' => 'Escribe el titulo del libro que quieres solicitar.'], 422);
}

if ($anio !== null && ($anio < 1000 || $anio > 2100)) {
    json_response(['success' => false, 'message' => 'El anio sugerido no es valido.'], 422);
}

$stmt = db()->prepare(
    'INSERT INTO solicitudes_libros
     (usuario_id, titulo_solicitado, autor_sugerido, genero_sugerido, anio_sugerido, mensaje)
     VALUES (?, ?, ?, ?, ?, ?)'
);
$stmt->execute([
    (int) $user['id'],
    $titulo,
    $autor ?: null,
    $genero ?: null,
    $anio,
    $mensaje ?: null,
]);

json_response([
    'success' => true,
    'message' => 'Tu solicitud de libro fue enviada al administrador.',
    'id' => (int) db()->lastInsertId(),
], 201);
