<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
$user = require_auth('cliente');

$compraId = (int) ($_GET['compra_id'] ?? 0);
if ($compraId <= 0) {
    json_response(['success' => false, 'message' => 'Compra no valida.'], 422);
}

$stmt = db()->prepare(
    'SELECT c.id AS compra_id, c.estado, c.usuario_id, l.id AS libro_id, l.titulo, l.archivo_pdf
     FROM compras c
     INNER JOIN libros l ON l.id = c.libro_id
     WHERE c.id = ? AND c.usuario_id = ? LIMIT 1'
);
$stmt->execute([$compraId, (int) $user['id']]);
$compra = $stmt->fetch();

if (!$compra || !in_array($compra['estado'], ['autorizada', 'descargada'], true)) {
    json_response(['success' => false, 'message' => 'No tienes autorizacion para descargar este libro.'], 403);
}

$pdfPath = realpath(BOOKKSPAYFUN_BACKEND . '/' . $compra['archivo_pdf']);
$pdfRoot = realpath(BOOKKSPAYFUN_PDFS);

if (!$pdfPath || !$pdfRoot || strncmp($pdfPath, $pdfRoot, strlen($pdfRoot)) !== 0 || !is_file($pdfPath)) {
    json_response(['success' => false, 'message' => 'El archivo PDF no esta disponible.'], 404);
}

$stmt = db()->prepare(
    'INSERT INTO descargas (compra_id, usuario_id, libro_id, ip_descarga, user_agent)
     VALUES (?, ?, ?, ?, ?)'
);
$stmt->execute([
    $compraId,
    (int) $user['id'],
    (int) $compra['libro_id'],
    $_SERVER['REMOTE_ADDR'] ?? '',
    substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 500),
]);

if ($compra['estado'] === 'autorizada') {
    $stmt = db()->prepare('UPDATE compras SET estado = "descargada" WHERE id = ?');
    $stmt->execute([$compraId]);
}

$filename = preg_replace('/[^A-Za-z0-9_-]+/', '-', $compra['titulo']) ?: 'libro';
$filename = trim($filename, '-') . '.pdf';

session_write_close();
header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Content-Length: ' . filesize($pdfPath));
header('X-Content-Type-Options: nosniff');
readfile($pdfPath);
exit;
