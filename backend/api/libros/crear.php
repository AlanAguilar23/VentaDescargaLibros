<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
require_auth('admin');

[$titulo, $sinopsis, $autor, $generoId, $anio, $precio, $estado] = validate_book_payload(request_data());

global $appConfig;

$portada = store_upload(
    'portada',
    BOOKKSPAYFUN_PUBLIC . '/uploads/covers',
    'public/uploads/covers',
    ['jpg', 'jpeg', 'png', 'webp'],
    ['image/jpeg', 'image/png', 'image/webp'],
    $appConfig['uploads']['cover_max_bytes'],
    true
);

$archivoPdf = store_upload(
    'archivo_pdf',
    BOOKKSPAYFUN_PDFS,
    'storage/pdfs',
    ['pdf'],
    ['application/pdf', 'application/x-pdf'],
    $appConfig['uploads']['pdf_max_bytes'],
    true
);

$stmt = db()->prepare(
    'INSERT INTO libros (titulo, sinopsis, autor, genero_id, anio_edicion, precio, portada, archivo_pdf, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([$titulo, $sinopsis, $autor, $generoId, $anio, $precio, $portada, $archivoPdf, $estado]);

json_response(['success' => true, 'message' => 'Libro guardado correctamente.', 'id' => (int) db()->lastInsertId()], 201);
