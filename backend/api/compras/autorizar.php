<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
$admin = require_auth('admin');

$data = request_data();
$id = (int) ($data['id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'ID de compra no valido.'], 422);
}

$pdo = db();
$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare(
        'SELECT c.*, l.genero_id
         FROM compras c
         INNER JOIN libros l ON l.id = c.libro_id
         WHERE c.id = ? FOR UPDATE'
    );
    $stmt->execute([$id]);
    $compra = $stmt->fetch();

    if (!$compra) {
        throw new RuntimeException('Compra no encontrada.');
    }
    if ($compra['estado'] !== 'pendiente') {
        throw new RuntimeException('Solo se pueden autorizar compras pendientes.');
    }

    $stmt = $pdo->prepare(
        'UPDATE compras
         SET estado = "autorizada", fecha_autorizacion = NOW(), autorizado_por = ?
         WHERE id = ?'
    );
    $stmt->execute([(int) $admin['id'], $id]);

    $stmt = $pdo->prepare(
        'INSERT INTO ganancias (compra_id, libro_id, genero_id, monto)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE monto = VALUES(monto)'
    );
    $stmt->execute([$id, (int) $compra['libro_id'], (int) $compra['genero_id'], (float) $compra['precio']]);

    $stmt = $pdo->prepare(
        'INSERT INTO autorizaciones (compra_id, admin_id, accion, motivo)
         VALUES (?, ?, "autorizada", NULL)'
    );
    $stmt->execute([$id, (int) $admin['id']]);

    $pdo->commit();
} catch (Throwable $exception) {
    $pdo->rollBack();
    json_response(['success' => false, 'message' => $exception->getMessage()], 422);
}

json_response(['success' => true, 'message' => 'Compra autorizada. El cliente ya puede descargar el PDF.']);
