<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
require_auth('admin');

$data = request_data();
$id = (int) ($data['id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'ID de libro no valido.'], 422);
}

$stmt = db()->prepare('SELECT * FROM libros WHERE id = ? LIMIT 1');
$stmt->execute([$id]);
$current = $stmt->fetch();
if (!$current) {
    json_response(['success' => false, 'message' => 'Libro no encontrado.'], 404);
}

[$titulo, $sinopsis, $autor, $generoId, $anio, $precio, $estado] = validate_book_payload($data);

global $appConfig;

$portada = store_upload(
    'portada',
    BOOKKSPAYFUN_PUBLIC . '/uploads/covers',
    'public/uploads/covers',
    ['jpg', 'jpeg', 'png', 'webp'],
    ['image/jpeg', 'image/png', 'image/webp'],
    $appConfig['uploads']['cover_max_bytes'],
    false
) ?? $current['portada'];

$archivoPdf = store_upload(
    'archivo_pdf',
    BOOKKSPAYFUN_PDFS,
    'storage/pdfs',
    ['pdf'],
    ['application/pdf', 'application/x-pdf'],
    $appConfig['uploads']['pdf_max_bytes'],
    false
) ?? $current['archivo_pdf'];

$stmt = db()->prepare(
    'UPDATE libros
     SET titulo = ?, sinopsis = ?, autor = ?, genero_id = ?, anio_edicion = ?, precio = ?, portada = ?, archivo_pdf = ?, estado = ?
     WHERE id = ?'
);
$stmt->execute([$titulo, $sinopsis, $autor, $generoId, $anio, $precio, $portada, $archivoPdf, $estado, $id]);

json_response(['success' => true, 'message' => 'Libro actualizado correctamente.']);
