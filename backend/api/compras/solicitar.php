<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
$user = require_auth('cliente');

$data = request_data();
$libroId = (int) ($data['libro_id'] ?? 0);
if ($libroId <= 0) {
    json_response(['success' => false, 'message' => 'Selecciona un libro valido.'], 422);
}

$stmt = db()->prepare(
    'SELECT l.id, l.titulo, l.precio, l.estado, g.nombre_genero AS genero
     FROM libros l
     INNER JOIN generos g ON g.id = l.genero_id
     WHERE l.id = ? AND l.estado = "activo" LIMIT 1'
);
$stmt->execute([$libroId]);
$libro = $stmt->fetch();

if (!$libro) {
    json_response(['success' => false, 'message' => 'El libro no esta disponible.'], 404);
}

$stmt = db()->prepare(
    'SELECT id, estado FROM compras
     WHERE usuario_id = ? AND libro_id = ? AND estado IN ("pendiente", "autorizada", "descargada")
     ORDER BY id DESC LIMIT 1'
);
$stmt->execute([(int) $user['id'], $libroId]);
$existing = $stmt->fetch();

if ($existing) {
    $compraId = (int) $existing['id'];
    $message = $existing['estado'] === 'pendiente'
        ? 'Ya tienes una solicitud pendiente para este libro.'
        : 'Ya tienes esta compra autorizada en tu cuenta.';
} else {
    $stmt = db()->prepare(
        'INSERT INTO compras (usuario_id, libro_id, precio, estado)
         VALUES (?, ?, ?, "pendiente")'
    );
    $stmt->execute([(int) $user['id'], $libroId, (float) $libro['precio']]);
    $compraId = (int) db()->lastInsertId();
    $message = 'Tu solicitud de compra fue registrada. Continua el proceso por WhatsApp.';
}

$whatsapp = preg_replace('/\D+/', '', config_value('whatsapp_admin'));
$text = implode("\n", [
    "Hola, quiero comprar el libro: {$libro['titulo']}.",
    "Mi nombre es: {$user['nombre_completo']}.",
    "Mi correo registrado es: {$user['correo']}.",
    "Precio del libro: $" . number_format((float) $libro['precio'], 2) . ' MXN.',
    'Por favor indicame los datos para realizar el pago.',
]);

json_response([
    'success' => true,
    'message' => $message,
    'compra_id' => $compraId,
    'estado' => $existing['estado'] ?? 'pendiente',
    'whatsapp_url' => "https://wa.me/{$whatsapp}?text=" . rawurlencode($text),
]);
