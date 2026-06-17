<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
$admin = require_auth('admin');

$data = request_data();
$id = (int) ($data['id'] ?? 0);
$motivo = clean_text($data['motivo_rechazo'] ?? '', 255);

if ($id <= 0) {
    json_response(['success' => false, 'message' => 'ID de compra no valido.'], 422);
}

$pdo = db();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare('SELECT id, estado FROM compras WHERE id = ? FOR UPDATE');
    $stmt->execute([$id]);
    $compra = $stmt->fetch();

    if (!$compra) {
        throw new RuntimeException('Compra no encontrada.');
    }
    if ($compra['estado'] !== 'pendiente') {
        throw new RuntimeException('Solo se pueden rechazar compras pendientes.');
    }

    $stmt = $pdo->prepare('UPDATE compras SET estado = "rechazada", motivo_rechazo = ? WHERE id = ?');
    $stmt->execute([$motivo, $id]);

    $stmt = $pdo->prepare(
        'INSERT INTO autorizaciones (compra_id, admin_id, accion, motivo)
         VALUES (?, ?, "rechazada", ?)'
    );
    $stmt->execute([$id, (int) $admin['id'], $motivo ?: null]);

    $pdo->commit();
} catch (Throwable $exception) {
    $pdo->rollBack();
    json_response(['success' => false, 'message' => $exception->getMessage()], 422);
}

json_response(['success' => true, 'message' => 'Compra rechazada.']);
